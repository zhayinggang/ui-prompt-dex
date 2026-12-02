import type { DemoDefinition } from '../../core/types';
import { button, element } from '../../ui/dom';

const reverbs = ['原声干音', '录音棚', '温暖剧场', '空灵大厅'] as const;

export default {
  id: 'vocal-mixer-panel',
  categoryId: 'music-ktv',
  name: 'K歌调音台与混响升降调面板',
  nameEn: 'Vocal Mixer & Pitch Key Panel',
  order: 50,
  summary: '集成人声/伴奏双轨音量推子、±6 半音升降调步进器与空间混响预设胶囊的专业修音控制面板。',
  explanation: '像 KTV 包厢墙上的调音器搬进手机里：高音唱不上去就降两个调，想要空间感就切到「录音棚」混响，还能随时把人声推大盖过伴奏。',
  tags: ['K歌调音台', '混响面板', '升降调', '半音变调', 'Vocal Mixer', 'Reverb Preset', 'Key Shift'],
  references: {
    web: { keyword: 'Web Audio API GainNode · ConvolverNode · AudioWorklet pitch shifter' },
    flutter: { keyword: 'Slider · ChoiceChip · SegmentedButton · FFI DSP engine' },
    swiftui: { keyword: 'AVAudioUnitTimePitch · AVAudioUnitReverb · Slider · Stepper' },
    compose: { keyword: 'Slider · FilterChip · AudioTrack / Oboe DSP parameters' },
  },
  prompt: {
    requirements: [
      '提供独立的「人声音量」与「伴奏音量」滑杆（0%–100%，右侧等宽实时百分比读数），以及每次 ±1 半音（范围 -6 至 +6，0 显示「原调」）的升降调步进控制与一键归零入口。',
      '空间混响区采用单选胶囊组（干音 / 录音棚 / 剧场 / 大厅），切换时在 180 ms 内高亮当前预设并即时刷新声场状态摘要。',
      '为变调越界（已达 -6 或 +6）提供明确的按钮 disabled 态，保证键盘 Tab 与方向键可完整操作全部推子与步进按钮。',
    ],
    acceptance: [
      '点击降调/升调至 ±6 极限时对应按钮自动禁用，点击「恢复原调」立即归零。',
      '调节人声、伴奏滑杆与混响预设时，顶部实时总线状态读数同步刷新。',
    ],
  },
  preview: {
    hint: '调节人声/伴奏推子、点击升降调步进或切换混响空间预设。',
    styles: `
      .mix-panel {
        display: grid; gap: var(--space-3); width: min(100%, 23rem); padding: var(--space-4);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: #f8fafc;
      }
      .mix-summary {
        display: flex; justify-content: space-between; align-items: center; padding-bottom: 8px;
        border-bottom: 1px solid rgba(255,255,255,0.1); font-size: 0.75rem; color: #a1a1aa;
      }
      .mix-summary strong { color: #f8fafc; font-size: 0.8125rem; }
      .mix-row { display: grid; grid-template-columns: 4.5rem 1fr 2.75rem; align-items: center; gap: 8px; font-size: 0.8125rem; }
      .mix-row input { width: 100%; accent-color: #f8fafc; margin: 0; }
      .mix-val { font-family: var(--app-mono); font-size: 0.75rem; text-align: end; color: #d4d4d8; font-variant-numeric: tabular-nums; }
      .mix-key-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 10px; border-radius: var(--radius-sm); background: #27272a; }
      .mix-key-btns { display: flex; align-items: center; gap: 6px; }
      .mix-step {
        min-width: 2rem; min-height: 1.875rem; padding: 0 8px; border-radius: 6px;
        border: 1px solid rgba(255,255,255,0.18); background: #18181b; color: #f8fafc; font: 600 0.75rem/1 var(--app-mono);
      }
      .mix-presets { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
      .mix-chip {
        min-height: 2rem; padding: 4px 6px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.14);
        background: #27272a; color: #d4d4d8; font-size: 0.75rem; font-weight: 600;
      }
      .mix-chip[aria-pressed="true"] { background: #f8fafc; color: #18181b; border-color: #f8fafc; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const panel = element('div', 'mix-panel');
      const summary = element('div', 'mix-summary');
      const busText = element('span');
      summary.append(element('strong', '', '实时修音调音台'), busText);

      let vocal = 82;
      let bgm = 65;
      let pitch = 0;
      let reverbIdx = 1;

      function makeSlider(label: string, init: number, onUpdate: (v: number) => void) {
        const row = element('label', 'mix-row');
        const input = element('input');
        input.type = 'range';
        input.min = '0';
        input.max = '100';
        input.value = String(init);
        const val = element('span', 'mix-val', `${init}%`);
        input.addEventListener('input', () => {
          onUpdate(input.valueAsNumber);
          val.textContent = `${input.value}%`;
          sync();
        });
        row.append(element('span', '', label), input, val);
        return { row, input, val };
      }

      const vocalRow = makeSlider('人声音量', vocal, (v) => { vocal = v; });
      const bgmRow = makeSlider('伴奏音量', bgm, (v) => { bgm = v; });

      const keyBar = element('div', 'mix-key-bar');
      const keyLabel = element('span', '', '伴奏升降调：原调 (0)');
      keyLabel.style.fontSize = '0.8125rem';
      const keyBtns = element('div', 'mix-key-btns');
      const downBtn = button('♭ -1', 'mix-step');
      const resetKey = button('原调', 'mix-step');
      const upBtn = button('♯ +1', 'mix-step');
      keyBtns.append(downBtn, resetKey, upBtn);
      keyBar.append(keyLabel, keyBtns);

      const presets = element('div', 'mix-presets');
      presets.setAttribute('role', 'group');
      presets.setAttribute('aria-label', '空间混响预设');
      const chipBtns = reverbs.map((name, idx) => {
        const c = button(name, 'mix-chip');
        c.addEventListener('click', () => {
          reverbIdx = idx;
          sync();
        });
        presets.append(c);
        return c;
      });

      panel.append(summary, vocalRow.row, bgmRow.row, keyBar, presets);
      stack.append(panel);
      host.append(stack);

      function sync(): void {
        const sign = pitch > 0 ? `+${pitch}` : String(pitch);
        keyLabel.textContent = `伴奏升降调：${pitch === 0 ? '原调 (0)' : `${sign} 半音`}`;
        downBtn.disabled = pitch <= -6;
        upBtn.disabled = pitch >= 6;
        resetKey.disabled = pitch === 0;
        chipBtns.forEach((c, i) => c.setAttribute('aria-pressed', String(i === reverbIdx)));
        busText.textContent = `${reverbs[reverbIdx] ?? ''} · 人声 ${vocal}% / 伴奏 ${bgm}%`;
      }

      downBtn.addEventListener('click', () => { pitch = Math.max(-6, pitch - 1); sync(); });
      upBtn.addEventListener('click', () => { pitch = Math.min(6, pitch + 1); sync(); });
      resetKey.addEventListener('click', () => { pitch = 0; sync(); });
      sync();

      return {
        replay() {
          pitch = pitch === 0 ? -2 : 0;
          reverbIdx = (reverbIdx + 1) % reverbs.length;
          sync();
        },
      };
    },
  },
} satisfies DemoDefinition;
