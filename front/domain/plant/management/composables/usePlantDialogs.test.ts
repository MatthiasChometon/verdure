import { describe, expect, it } from 'vitest';
import { usePlantDialogs } from './usePlantDialogs';

const monstera = { id: '1', name: 'Monstera' } as Plant;

describe('usePlantDialogs', () => {
  it('opens the form on a plant to edit', () => {
    const { isFormOpen, editingPlant, openEdit } = usePlantDialogs();

    openEdit(monstera);

    expect(isFormOpen.value).toBe(true);
    expect(editingPlant.value).toEqual(monstera);
  });

  it('opens an empty form to create, forgetting the previous plant', () => {
    const { isFormOpen, editingPlant, openEdit, openCreate } = usePlantDialogs();
    openEdit(monstera);

    openCreate();

    expect(isFormOpen.value).toBe(true);
    expect(editingPlant.value).toBeUndefined();
  });
});
