<script setup lang="ts">
const { plant = undefined } = defineProps<{ plant?: Plant | undefined }>();

const { nameMaxLength, descriptionMaxLength } = usePlantConstraints();

const emit = defineEmits<{ saved: [] }>();

const isEditing = plant !== undefined;

const { fields, safety, advicePending, nameCounter, descriptionCounter } = usePlantForm(plant);
const { name, species, description, file, summerDays, winterDays, lastWateredOn } = fields;

const { suggestingName, suggestName } = usePlantNameSuggestion(name, species);

const { submitting, failed, save } = usePlantSave(plant, fields);

const submit = async (): Promise<void> => {
  await save();
  if (!failed.value) {
    emit('saved');
  }
};
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="submit">
    <UFormField :label="$t('plant.form.name')" required>
      <template #hint>
        <span
          class="text-xs tabular-nums"
          :class="nameCounter.atMax ? 'text-warning' : 'text-dimmed'"
        >
          {{ nameCounter.text }}
        </span>
      </template>
      <div class="flex items-center gap-2">
        <UInput
          v-model="name"
          required
          :maxlength="nameMaxLength"
          enterkeyhint="next"
          class="flex-1"
        />
        <UButton
          icon="i-lucide-dices"
          color="primary"
          variant="soft"
          square
          :loading="suggestingName"
          :aria-label="$t('plant.form.suggestName')"
          :title="$t('plant.form.suggestName')"
          @click="suggestName"
        />
      </div>
    </UFormField>

    <PlantSpeciesField v-model="species" />

    <PlantSafetyPreview v-if="species !== ''" :safety="safety" :pending="advicePending" />

    <UFormField :label="$t('plant.form.description')">
      <template #hint>
        <span
          class="text-xs tabular-nums"
          :class="descriptionCounter.atMax ? 'text-warning' : 'text-dimmed'"
        >
          {{ descriptionCounter.text }}
        </span>
      </template>
      <UTextarea
        v-model="description"
        :rows="3"
        :maxlength="descriptionMaxLength"
        :placeholder="$t('plant.form.descriptionPlaceholder')"
        class="w-full"
      />
    </UFormField>

    <PlantImageField
      v-model="file"
      :initial-url="plant?.imageUrl ?? undefined"
      @identified="species = $event"
    />

    <WateringFields
      v-model:summer-days="summerDays"
      v-model:winter-days="winterDays"
      v-model:last-watered-on="lastWateredOn"
    />

    <UAlert
      v-if="failed"
      role="alert"
      color="error"
      variant="soft"
      icon="i-lucide-triangle-alert"
      :title="$t('plant.form.error')"
    />

    <div class="flex justify-end">
      <UButton type="submit" :loading="submitting" :disabled="name === '' || species === ''">
        {{ isEditing ? $t('plant.form.save') : $t('plant.form.submit') }}
      </UButton>
    </div>
  </form>
</template>
