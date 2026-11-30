import type { Ref } from 'vue';

export type Focusable = { focus: () => void };

export type GridNavigationOptions = {
  plants: () => Plant[];
  // True while a dialog is open — the hover shortcuts stay out of its way.
  blocked: () => boolean;
  onWater: (plant: Plant) => void;
  onEdit: (plant: Plant) => void;
  onDelete: (plant: Plant) => void;
};

export type UsePlantGridNavigation = {
  focusedIndex: Ref<number>;
  setCard: (index: number, instance: unknown) => void;
  onFocusin: (event: FocusEvent) => void;
  onMouseover: (event: MouseEvent) => void;
  onMouseleave: () => void;
};
