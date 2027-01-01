import { describe, expect, it } from "vitest";
import { reorderLayers } from "@/components/builder/layer-order";

const nodes = [{ id: "back", x: 10 }, { id: "middle", x: 20 }, { id: "front", x: 30 }];
describe("Element stacking", () => {
  it("moves forward by one layer", () => {
    expect(reorderLayers(nodes, "back", "up").map(n => n.id)).toEqual(["middle", "back", "front"]);
  });
  it("moves backward by one layer", () => {
    expect(reorderLayers(nodes, "front", "down").map(n => n.id)).toEqual(["back", "front", "middle"]);
  });
  it("brings an element to the very front without changing it", () => {
    const reordered = reorderLayers(nodes, "back", "front");
    expect(reordered.map(n => n.id)).toEqual(["middle", "front", "back"]);
    expect(reordered[2]).toBe(nodes[0]);
    expect(nodes.map(n => n.id)).toEqual(["back", "middle", "front"]);
  });
  it("sends an element to the very back", () => {
    expect(reorderLayers(nodes, "front", "back").map(n => n.id)).toEqual(["front", "back", "middle"]);
  });
  it("leaves boundaries, missing elements, and empty designs unchanged", () => {
    expect(reorderLayers(nodes, "front", "up")).toBe(nodes);
    expect(reorderLayers(nodes, "back", "down")).toBe(nodes);
    expect(reorderLayers(nodes, "front", "front")).toBe(nodes);
    expect(reorderLayers(nodes, "back", "back")).toBe(nodes);
    expect(reorderLayers(nodes, "missing", "front")).toBe(nodes);
    expect(reorderLayers([], "missing", "up")).toEqual([]);
  });
});