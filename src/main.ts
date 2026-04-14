import 'reveal.js/reveal.css';
import 'reveal.js/theme/black.css';
import Reveal from 'reveal.js';
import Markdown from 'reveal.js/plugin/markdown';
import Math from 'reveal.js/plugin/math';
import './style.css';

let deck = new Reveal({
  plugins: [Markdown, Math],
  katex: {
    local: 'node_modules/katex',
  },
});
deck.initialize();

const pos_range = document.getElementById("pos_range") as HTMLInputElement;
const pos_text = document.getElementById("pos_text") as HTMLInputElement;
const neg_range = document.getElementById("neg_range") as HTMLInputElement;
const neg_text = document.getElementById("neg_text") as HTMLInputElement;
const result_range = document.getElementById("result_range") as HTMLInputElement;
const result_text = document.getElementById("result_text") as HTMLInputElement;

const positive_button = document.getElementById("positive_recommend") as HTMLButtonElement;
const negative_button = document.getElementById("negative_recommend") as HTMLButtonElement;

type ValueName = "pos" | "neg" | "result";
const values: Record<ValueName, number> = {} as any;

const InputSource = {
  SLIDER: 0,
  TEXT: 1,
  BUTTON: 2
} as const;
type InputSource = (typeof InputSource)[keyof typeof InputSource];

function update(key: ValueName, range: HTMLInputElement, text: HTMLInputElement, inputSource: typeof InputSource.SLIDER | typeof InputSource.TEXT): void;
function update(key: ValueName, range: HTMLInputElement, text: HTMLInputElement, inputSource: typeof InputSource.BUTTON, value: number): void;
function update(key: ValueName, range: HTMLInputElement, text: HTMLInputElement, inputSource: InputSource, value?: number): void {
  switch (inputSource) {
    case InputSource.SLIDER:
      value = range.valueAsNumber;
      break;
    case InputSource.TEXT:
      value = Number.parseFloat(text.value);
      break;
    case InputSource.BUTTON:
      value = value as number;
      range.value = value.toString();
      break;
    default:
      value = value as number;
      inputSource satisfies never;
  }
  if (inputSource !== InputSource.SLIDER) {
    range.value = value.toString();
  }
  if (inputSource !== InputSource.TEXT) {
    text.value = value.toFixed(key === "result" ? 15 : 3);
  }
  values[key] = value;
}

(pos_range.oninput = () => update("pos", pos_range, pos_text, InputSource.SLIDER))();
(neg_range.oninput = () => update("neg", neg_range, neg_text, InputSource.SLIDER))();
(result_range.oninput = () => update("result", result_range, result_text, InputSource.SLIDER))();

pos_text.oninput = () => update("pos", pos_range, pos_text, InputSource.TEXT);
neg_text.oninput = () => update("neg", neg_range, neg_text, InputSource.TEXT);
result_text.oninput = () => update("result", result_range, result_text, InputSource.TEXT);

positive_button.onclick = () => {
  const { pos, neg, result } = values;
  // p(F | Z) = p(Z | F) p(F) / p(Z)
  //          = p(Z | F) p(F) / (p(Z | F)p(F) + p(Z |~F)p(~F))
  //          = p(Z | F) p(F) / (p(Z | F)p(F) + p(Z |~F)(1-p(F)))
  update("result", result_range, result_text, InputSource.BUTTON, pos*result/(pos*result + neg*(1-result)));
}

negative_button.onclick = () => {
  const { pos, neg, result } = values;
  // p(F |~Z) = p(~Z | F) p(F) / p(~Z)
  //          = p(~Z | F) p(F) / (p(~Z | F)p(F) + p(~Z |~F)p(~F))
  //          = (1-p(Z | F)) p(F) / ((1-p(Z | F))p(F) + (1-p(Z |~F))(1-p(F)))
  update("result", result_range, result_text, InputSource.BUTTON, (1-pos)*result / ((1-pos)*result + (1-neg)*(1-result)));
}
