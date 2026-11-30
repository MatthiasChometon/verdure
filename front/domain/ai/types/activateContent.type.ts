export type Text = () => string;

export type ActivateRequirement = {
  key: 'os' | 'gpu' | 'ram' | 'disk';
  icon: string;
  label: Text;
};
export type ActivatePerk = {
  key: 'private' | 'power' | 'smartSearch' | 'free';
  icon: string;
  title: Text;
};
export type ActivateCapability = {
  key: 'diagnosis' | 'search' | 'recognition';
  icon: string;
  title: Text;
  desc: Text;
};
export type ActivatePanel = { key: 'local' | 'connect' | 'anywhere'; title: Text; desc: Text };
export type ActivateStep = { number: number; title: Text };

export type UseActivateContent = {
  folderUrl: string;
  requirements: ActivateRequirement[];
  perks: ActivatePerk[];
  capabilities: ActivateCapability[];
  panels: ActivatePanel[];
  steps: ActivateStep[];
};
