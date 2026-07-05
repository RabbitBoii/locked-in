import { PointerSensor } from "@dnd-kit/core";

/**
 * PointerSensor that refuses to start a drag from interactive elements,
 * so inline editing (inputs, textareas) and buttons inside a draggable
 * card behave normally — typing spaces, selecting text, clicking.
 */
export class SmartPointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: "onPointerDown" as const,
      handler: ({ nativeEvent }: { nativeEvent: PointerEvent }) => {
        const target = nativeEvent.target as HTMLElement | null;
        if (target?.closest("input, textarea, select, button, a, [contenteditable]")) {
          return false;
        }
        return true;
      },
    },
  ];
}
