import assert from "node:assert/strict";
import test from "node:test";
import { useEditorStore } from "../lib/store.ts";
import { findClearPosition } from "../lib/text-placement.ts";

const image = { width: 640, height: 400 };
const box = { x: 250, y: 160, width: 140, height: 60 };

test("a late subject cutout reveals hidden text without moving it again on the next render", () => {
  const mask = new Uint8Array(48 * 48);
  for (let row = 0; row < 48; row++) mask.fill(255, row * 48 + 12, row * 48 + 36);

  assert.equal(findClearPosition(null, image, box), null);
  const position = findClearPosition(mask, image, box);
  assert.ok(position);
  assert.ok(position.x < image.width / 4 || position.x + box.width > image.width * 0.75);
  assert.equal(findClearPosition(mask, image, { ...box, ...position }), null);
});

test("a second layer starts away from the first and longer text stays inside the photo", () => {
  const next = findClearPosition(null, image, box, [box]);
  assert.ok(next);
  assert.ok(Math.abs(next.x - box.x) >= box.width || Math.abs(next.y - box.y) >= box.height);
  const longer = { ...box, width: 500 };
  const shifted = findClearPosition(null, image, longer);
  assert.equal(shifted.x + longer.width, image.width);
});

test("new text uses the displayed image size and manual positioning survives typing", () => {
  const editor = useEditorStore.getState();
  editor.reset();
  editor.addText();
  assert.equal(useEditorStore.getState().texts.length, 0);
  editor.setCanvasDimensions(296, 197);
  editor.setCanvasPreset("instagram-story");
  editor.addText();
  const [layer] = useEditorStore.getState().texts;
  assert.ok(layer.x >= 0 && layer.x < 296);
  assert.ok(layer.y >= 0 && layer.y + layer.fontSize <= 197);
  assert.ok(layer.fontSize < 72);
  assert.equal(layer.autoPosition, true);

  editor.updateText(layer.id, { x: 100, y: 80 });
  editor.updateText(layer.id, { content: "Hello" });
  const [moved] = useEditorStore.getState().texts;
  assert.equal(moved.autoPosition, false);
  assert.equal(moved.x, 100);
  assert.equal(moved.y, 80);
});
