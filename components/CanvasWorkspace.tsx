"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Stage, Layer, Text, Transformer, Rect, Line } from "react-konva";
import type { Stage as StageType } from "konva/lib/Stage";
import type { Text as TextType } from "konva/lib/shapes/Text";
import type { Transformer as TransformerType } from "konva/lib/shapes/Transformer";
import { useEditorStore, type TextElement } from "@/lib/store";
import { findClearPosition, readSubjectMask, type TextBounds } from "@/lib/text-placement";
import { useTheme } from "@/components/ThemeProvider";
import { URLImage } from "./URLImage";

// Snapping threshold in pixels
const SNAP_THRESHOLD = 8;

export function CanvasWorkspace({ panelHeight }: { panelHeight: number }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<StageType>(null);
    const transformerRef = useRef<TransformerType>(null);
    const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [subject, setSubject] = useState<{ src: string; mask: Uint8Array | null } | null>(null);
    const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
    const { theme } = useTheme();

    const {
        image,
        foregroundImage,
        isProcessing,
        imageOpacity,
        backgroundVisible,
        foregroundVisible,
        texts,
        selectedTextId,
        setSelectedTextId,
        updateText,
        setCanvasDimensions,
        deleteText,
        duplicateText,
        undo,
        redo,
        pushHistory,
    } = useEditorStore();

    const isDark = theme === "dark";

    // Calculate responsive stage size
    useEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                const container = containerRef.current;
                const width = container.clientWidth;
                const height = container.clientHeight;
                setStageSize({ width, height });
            }
        };

        updateSize();
        window.addEventListener("resize", updateSize);
        return () => window.removeEventListener("resize", updateSize);
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Undo: Ctrl/Cmd + Z
            if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
                e.preventDefault();
                undo();
            }
            // Redo: Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y
            if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
                e.preventDefault();
                redo();
            }
            // Delete selected text
            if ((e.key === "Delete" || e.key === "Backspace") && selectedTextId) {
                const activeElement = document.activeElement;
                if (activeElement?.tagName !== "INPUT" && activeElement?.tagName !== "TEXTAREA") {
                    e.preventDefault();
                    deleteText(selectedTextId);
                }
            }
            // Duplicate: Ctrl/Cmd + D
            if ((e.ctrlKey || e.metaKey) && e.key === "d" && selectedTextId) {
                e.preventDefault();
                duplicateText(selectedTextId);
            }
            // Arrow key movement
            if (selectedTextId && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
                const activeElement = document.activeElement;
                if (activeElement?.tagName !== "INPUT" && activeElement?.tagName !== "TEXTAREA") {
                    e.preventDefault();
                    const delta = e.shiftKey ? 10 : 1;
                    const text = texts.find((t) => t.id === selectedTextId);
                    if (text) {
                        let { x, y } = text;
                        switch (e.key) {
                            case "ArrowUp": y -= delta; break;
                            case "ArrowDown": y += delta; break;
                            case "ArrowLeft": x -= delta; break;
                            case "ArrowRight": x += delta; break;
                        }
                        updateText(selectedTextId, { x, y });
                    }
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedTextId, texts, undo, redo, deleteText, duplicateText, updateText]);

    // Handle image load to get natural dimensions
    const handleImageLoad = useCallback((img: HTMLImageElement) => {
        const { width: containerWidth, height: containerHeight } = stageSize;
        const padding = 40;
        const availableWidth = Math.max(1, containerWidth - padding * 2);
        const availableHeight = Math.max(1, containerHeight - padding * 2);

        const imgRatio = img.width / img.height;
        const containerRatio = availableWidth / availableHeight;

        let newWidth, newHeight;
        if (imgRatio > containerRatio) {
            newWidth = availableWidth;
            newHeight = availableWidth / imgRatio;
        } else {
            newHeight = availableHeight;
            newWidth = availableHeight * imgRatio;
        }

        setImageSize({ width: newWidth, height: newHeight });
        setCanvasDimensions(newWidth, newHeight);
    }, [stageSize, setCanvasDimensions]);

    const handleSubjectLoad = useCallback((img: HTMLImageElement) => {
        setSubject({ src: img.src, mask: readSubjectMask(img) });
    }, []);
    const mask = subject?.src === foregroundImage ? subject.mask : undefined;

    // A cutout can arrive after the user has typed. Measure the rendered text
    // and only reposition layers the user hasn't moved themselves.
    useEffect(() => {
        const stage = stageRef.current;
        if (!stage || !imageSize.width) return;
        const visibleMask = foregroundVisible && imageOpacity >= 0.5 ? mask ?? null : null;
        const earlier: TextBounds[] = [];
        for (const text of texts) {
            if (!text.visible) continue;
            const node = stage.findOne<TextType>(`#${text.id}`);
            if (!node) continue;
            const { width, height } = node.getClientRect({ skipShadow: true, skipStroke: true });
            const box = { x: text.x, y: text.y, width, height };
            const position = text.autoPosition && findClearPosition(visibleMask, imageSize, box, earlier);
            if (position) updateText(text.id, { ...position, autoPosition: true });
            earlier.push(position ? { ...box, ...position } : box);
        }
    }, [mask, foregroundVisible, imageOpacity, imageSize, texts, updateText]);

    // Attach transformer to selected text
    useEffect(() => {
        if (!transformerRef.current || !stageRef.current) return;

        const stage = stageRef.current;
        const transformer = transformerRef.current;

        if (selectedTextId) {
            const selectedNode = stage.findOne(`#${selectedTextId}`);
            if (selectedNode) {
                transformer.nodes([selectedNode]);
                transformer.getLayer()?.batchDraw();
            }
        } else {
            transformer.nodes([]);
            transformer.getLayer()?.batchDraw();
        }
    }, [selectedTextId, texts]);

    // Click on stage background to deselect
    const handleStageClick = (e: { target: { getStage: () => StageType | null } }) => {
        if (e.target === e.target.getStage()) {
            setSelectedTextId(null);
        }
    };

    // Calculate image position to center it
    const imageX = (stageSize.width - imageSize.width) / 2;
    const imageY = (stageSize.height - imageSize.height) / 2;
    // Fit the preview above the mobile controls without changing export coordinates.
    const previewScale = panelHeight && imageSize.height
        ? Math.min(1, Math.max(1, stageSize.height - panelHeight - 32) / imageSize.height)
        : 1;

    // Calculate snapping guides
    const handleDrag = (textId: string, node: TextType) => {
        const x = node.x();
        const y = node.y();
        const width = node.width() * node.scaleX();
        const height = node.height() * node.scaleY();

        const centerX = x + width / 2;
        const centerY = y + height / 2;

        const canvasCenterX = imageX + imageSize.width / 2;
        const canvasCenterY = imageY + imageSize.height / 2;

        let snapX: number | null = null;
        let snapY: number | null = null;

        // Snap to center X
        if (Math.abs(centerX - canvasCenterX) < SNAP_THRESHOLD) {
            node.x(canvasCenterX - width / 2);
            snapX = canvasCenterX;
        }

        // Snap to center Y
        if (Math.abs(centerY - canvasCenterY) < SNAP_THRESHOLD) {
            node.y(canvasCenterY - height / 2);
            snapY = canvasCenterY;
        }

        setGuides({ x: snapX, y: snapY });
    };

    const handleDragEnd = (textId: string, node: TextType) => {
        pushHistory();
        updateText(textId, {
            x: node.x() - imageX,
            y: node.y() - imageY,
        });
        setGuides({ x: null, y: null });
    };

    // Export canvas as image
    const exportCanvas = useCallback(() => {
        if (!stageRef.current || !image) return;

        if (transformerRef.current) {
            transformerRef.current.hide();
        }

        const stage = stageRef.current;
        const dataUrl = stage.toDataURL({
            pixelRatio: 2,
            x: imageX,
            y: imageY,
            width: imageSize.width,
            height: imageSize.height,
        });

        if (transformerRef.current) {
            transformerRef.current.show();
        }

        const link = document.createElement("a");
        link.download = "text-behind-image.png";
        link.href = dataUrl;
        link.click();
    }, [image, imageX, imageY, imageSize]);

    useEffect(() => {
        (window as unknown as { exportCanvas: () => void }).exportCanvas = exportCanvas;
    }, [exportCanvas]);

    const checkerColor1 = isDark ? "#1a1a1a" : "#faf9f7";
    const checkerColor2 = isDark ? "#252525" : "#eeedea";

    // Get text shadow/stroke config for Konva
    const getTextConfig = (text: TextElement) => ({
        shadowColor: text.shadowEnabled ? text.shadowColor : undefined,
        shadowBlur: text.shadowEnabled ? text.shadowBlur : 0,
        shadowOffsetX: text.shadowEnabled ? text.shadowOffsetX : 0,
        shadowOffsetY: text.shadowEnabled ? text.shadowOffsetY : 0,
        shadowOpacity: text.shadowEnabled ? 1 : 0,
        stroke: text.strokeEnabled ? text.strokeColor : undefined,
        strokeWidth: text.strokeEnabled ? text.strokeWidth : 0,
    });

    return (
        <div
            ref={containerRef}
            className={`relative w-full h-full overflow-hidden rounded-2xl transition-colors ${isDark ? "bg-zinc-900" : "bg-zinc-100"
                }`}
            style={{
                backgroundImage: `
          linear-gradient(45deg, ${checkerColor2} 25%, transparent 25%),
          linear-gradient(-45deg, ${checkerColor2} 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, ${checkerColor2} 75%),
          linear-gradient(-45deg, transparent 75%, ${checkerColor2} 75%)
        `,
                backgroundSize: "24px 24px",
                backgroundPosition: "0 0, 0 12px, 12px -12px, -12px 0px",
                backgroundColor: checkerColor1,
            }}
        >
            <Stage
                ref={stageRef}
                style={{ transform: `translateY(${-panelHeight / 2}px) scale(${previewScale})` }}
                width={stageSize.width}
                height={stageSize.height}
                onClick={handleStageClick}
                onTap={handleStageClick}
            >
                <Layer>
                    {/* Canvas background */}
                    {image && (
                        <Rect
                            x={imageX}
                            y={imageY}
                            width={imageSize.width}
                            height={imageSize.height}
                            fill="#000"
                            cornerRadius={8}
                            shadowColor="rgba(0,0,0,0.4)"
                            shadowBlur={40}
                            shadowOffset={{ x: 0, y: 15 }}
                            shadowOpacity={0.6}
                        />
                    )}

                    {/* Layer 1: Background image */}
                    {image && backgroundVisible && (
                        <URLImage
                            src={image}
                            x={imageX}
                            y={imageY}
                            width={imageSize.width}
                            height={imageSize.height}
                            onLoad={handleImageLoad}
                        />
                    )}

                    {/* Layer 2: Text elements */}
                    {texts.filter(t => t.visible).map((text) => (
                        <Text
                            key={text.id}
                            id={text.id}
                            x={text.x + imageX}
                            y={text.y + imageY}
                            text={text.content}
                            fontSize={text.fontSize}
                            fontFamily={text.fontFamily}
                            fontStyle={`${text.fontStyle}${text.fontWeight >= 600 ? " bold" : ""}`}
                            fill={text.fill}
                            align={text.align}
                            letterSpacing={text.letterSpacing}
                            lineHeight={text.lineHeight}
                            rotation={text.rotation}
                            scaleX={text.scaleX}
                            scaleY={text.scaleY}
                            draggable
                            {...getTextConfig(text)}
                            onClick={() => setSelectedTextId(text.id)}
                            onTap={() => setSelectedTextId(text.id)}
                            onDragMove={(e) => handleDrag(text.id, e.target as TextType)}
                            onDragEnd={(e) => handleDragEnd(text.id, e.target as TextType)}
                            onTransformEnd={(e) => {
                                const node = e.target as TextType;
                                pushHistory();
                                updateText(text.id, {
                                    x: node.x() - imageX,
                                    y: node.y() - imageY,
                                    rotation: node.rotation(),
                                    scaleX: node.scaleX(),
                                    scaleY: node.scaleY(),
                                });
                            }}
                        />
                    ))}

                    {/* Layer 3: Foreground */}
                    {foregroundImage && foregroundVisible && mask !== null && (
                        <URLImage
                            src={foregroundImage}
                            x={imageX}
                            y={imageY}
                            width={imageSize.width}
                            height={imageSize.height}
                            opacity={imageOpacity}
                            listening={false}
                            onLoad={handleSubjectLoad}
                        />
                    )}

                    {/* Snapping guides */}
                    {guides.x !== null && (
                        <Line
                            points={[guides.x, imageY, guides.x, imageY + imageSize.height]}
                            stroke="#f04a19"
                            strokeWidth={1}
                            dash={[4, 4]}
                        />
                    )}
                    {guides.y !== null && (
                        <Line
                            points={[imageX, guides.y, imageX + imageSize.width, guides.y]}
                            stroke="#f04a19"
                            strokeWidth={1}
                            dash={[4, 4]}
                        />
                    )}

                    {/* Transformer */}
                    <Transformer
                        ref={transformerRef}
                        borderStroke="#f04a19"
                        borderStrokeWidth={2}
                        anchorStroke="#f04a19"
                        anchorFill="#ffffff"
                        anchorSize={10}
                        anchorCornerRadius={5}
                        boundBoxFunc={(oldBox, newBox) => {
                            if (newBox.width < 20 || newBox.height < 20) {
                                return oldBox;
                            }
                            return newBox;
                        }}
                        rotateEnabled={true}
                        enabledAnchors={[
                            "top-left",
                            "top-right",
                            "bottom-left",
                            "bottom-right",
                        ]}
                    />
                </Layer>
            </Stage>

            {image && !isProcessing && (!foregroundImage || mask === null) && (
                <p role="alert" className="absolute inset-x-3 top-3 mx-auto w-fit rounded-lg bg-amber-100 px-4 py-2 text-sm text-amber-950">
                    Couldn’t separate the subject. Use Replace to try the image again.
                </p>
            )}

            {/* Keyboard shortcuts hint - hidden on mobile */}
            <div className={`absolute bottom-4 left-4 text-xs hidden md:block ${isDark ? "text-zinc-600" : "text-zinc-400"
                }`}>
                <span className="opacity-60">Ctrl+Z: Undo • Ctrl+D: Duplicate • Del: Delete</span>
            </div>
        </div>
    );
}
