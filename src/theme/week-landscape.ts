const day = {
  sky: '#FFF0CF', zenith: '#F9D5B4', middle: '#FFE7AE', horizon: '#FFF1C8',
  glow: '#FFF2BC', cloud: '#FFF4D9', birds: '#925D42', far: '#E9B783',
  mid: '#B5B284', near: '#77947A', lake: '#B5CFB6', light: '#F9E6B0',
  bank: '#446F5B', forest: '#315B48', slope: '#719657', meadow: '#477A4F',
  shade: '#224D3B',
};
const evening = {
  sky: '#183D39', zenith: '#23494A', middle: '#94AB95', horizon: '#EFBD83',
  glow: '#FFE7A6', cloud: '#60827C', birds: '#EBF0D8', far: '#628C86',
  mid: '#477975', near: '#37645E', lake: '#87B6AC', light: '#FFF1BE',
  bank: '#214C4B', forest: '#133737', slope: '#496F54', meadow: '#335F47',
  shade: '#132F2D',
};

export const weekLandscape = { day, evening } as const;

export const landscapeInk = {
  sun: '#FFFADE', star: '#FFF6C5', glint: '#FFF1C2',
  shadow: '#274E3E', tailShade: '#AC562B', tail: '#F6BA58',
  tailTip: '#FFF1CA', farLeg: '#A8572D', coatShade: '#DA8036',
  coat: '#F2AC4C', chest: '#FFEDC4', thighShade: '#BD622D',
  thigh: '#E79940', paw: '#FFF0C9', scarfShade: '#AF4225',
  scarf: '#E46135', face: '#F1A344', muzzle: '#FFEBC2',
  nose: '#452F29', eye: '#352C26', mouth: '#603824',
  earShade: '#90421F', ear: '#BB612B', tuft: '#F8CA6D',
  pollen: '#F7C664',
} as const;
