import type { DemoDefinition } from '../../core/types';
import { button, element, setButtonLabel } from '../../ui/dom';

export default {
  id: 'vocal-accompaniment-console',
  categoryId: 'music-ktv',
  name: '原伴唱切换与 K 歌主控台',
  nameEn: 'Original / Accompaniment KTV Console',
  order: 55,
  summary: 'K 歌录制底栏的核心操控坞，支持原唱导唱与纯伴奏音轨零卡顿热切换、耳返监听开关及防误触重唱确认。',
  explanation: '像 KTV 点歌台最常用的那一排按键：忘词不会唱了立刻点亮「原唱」跟着唱两句，熟悉了再切回「伴唱」，录劈叉了还能一键重录。',
  tags: ['原伴切换', '原唱伴唱', 'K歌主控台', '耳返监听', '重唱确认', 'Vocal Switch', 'KTV Dock'],
  references: {
    web: { keyword: 'Dual GainNode crossfade (15ms ramp) · aria-pressed toggle' },
    flutter: { keyword: 'just_audio multi-track volume crossfade · BottomAppBar' },
    swiftui: { keyword: 'AVAudioPlayerNode volume ramp · HStack capsule dock' },
    compose: { keyword: 'ExoPlayer trackSelectionParameters / dual player crossfade' },
  },
  prompt: {
    requirements: [
      '采用双音轨同步播放、15–30 ms 增益交叉淡化（Gain Crossfade）切换「原唱导唱」与「纯伴奏」，杜绝重新加载音频导致的时间轴错位与爆音。',
      '主控坞集中排布「重唱」「录制/暂停核心红点键」「原/伴胶囊开关」与「耳返开关」，原唱激活时显示高辨识度高亮态提示当前正在播放示范人声。',
      '点击「重唱」时若已有录制时长，需弹出内联二次确认条防止误触丢失整首录音，取消后焦点回到重唱键。',
    ],
    acceptance: [
      '切换原唱与伴唱时录制计时连续不中断，状态文案与 aria-pressed 实时同步。',
      '点击重唱先出现确认保护提示，确认后计时器清零重新开始录制。',
    ],
  },
  preview: {
    hint: '切换「原唱 / 伴唱」与「耳返」，或点击「重唱」体验防误触二次确认保护。',
    styles: `
      .ktv-dock-wrap {
        display: grid; gap: var(--space-3); width: min(100%, 23rem); padding: var(--space-4);
        border-radius: var(--radius-lg); border: 1px solid var(--stage-rule);
        background: #18181b; color: #f8fafc;
      }
      .ktv-rec-head { display: flex; justify-content: space-between; align-items: center; font-size: 0.8125rem; }
      .ktv-rec-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #ef4444; margin-right: 6px; }
      .ktv-rec-head[data-recording="false"] .ktv-rec-dot { background: #71717a; }
      .ktv-timer { font-family: var(--app-mono); font-size: 0.875rem; font-variant-numeric: tabular-nums; }
      .ktv-track-banner {
        padding: 8px 12px; border-radius: var(--radius-sm); background: #27272a;
        border: 1px solid rgba(255,255,255,0.08); font-size: 0.75rem; color: #d4d4d8;
      }
      .ktv-controls { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; align-items: center; }
      .ktv-btn {
        display: grid; justify-items: center; gap: 3px; min-height: 2.75rem; padding: 6px 4px;
        border-radius: 10px; border: 1px solid rgba(255,255,255,0.14); background: #27272a;
        color: #e4e4e7; font-size: 0.75rem; font-weight: 600;
      }
      .ktv-btn[aria-pressed="true"] { background: #f8fafc; color: #18181b; border-color: #f8fafc; }
      .ktv-rec-btn { background: rgba(239, 68, 68, 0.18); border-color: rgba(239, 68, 68, 0.48); color: #fecaca; }
      .ktv-confirm {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 10px; border-radius: var(--radius-sm); background: #292524;
        border: 1px solid rgba(251, 191, 36, 0.35); font-size: 0.75rem;
      }
      .ktv-confirm-btns { display: flex; gap: 6px; }
      .ktv-mini-btn { padding: 4px 10px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.18); background: #18181b; color: #f8fafc; font-size: 0.75rem; }
      .ktv-mini-danger { background: #ef4444; border-color: #ef4444; color: #ffffff; font-weight: 600; }
    `,
    mount(host) {
      const stack = element('div', 'demo-stack');
      const wrap = element('div', 'ktv-dock-wrap');
      const head = element('div', 'ktv-rec-head');
      const recState = element('span');
      const dot = element('span', 'ktv-rec-dot');
      const recLabel = element('span', '', '正在录制人声');
      recState.append(dot, recLabel);
      const timerEl = element('span', 'ktv-timer', '00:24 / 03:48');
      head.append(recState, timerEl);

      const banner = element('div', 'ktv-track-banner');
      const confirmBar = element('div', 'ktv-confirm');
      confirmBar.hidden = true;
      const confirmBtns = element('div', 'ktv-confirm-btns');
      const cancelRetake = button('继续唱', 'ktv-mini-btn');
      const okRetake = button('确认重录', 'ktv-mini-btn ktv-mini-danger');
      confirmBtns.append(cancelRetake, okRetake);
      confirmBar.append(element('span', '', '放弃已录的 24 秒重新开唱？'), confirmBtns);

      const controls = element('div', 'ktv-controls');
      const retakeBtn = button('重唱', 'ktv-btn');
      const recToggle = button('暂停录制', 'ktv-btn ktv-rec-btn');
      const vocalSwitch = button('原唱：关', 'ktv-btn');
      const monitorSwitch = button('耳返：开', 'ktv-btn');
      controls.append(retakeBtn, recToggle, vocalSwitch, monitorSwitch);

      wrap.append(head, banner, confirmBar, controls);
      stack.append(wrap);
      host.append(stack);

      let recording = true;
      let originalVocal = false;
      let earMonitor = true;
      let sec = 24;
      let interval = 0;

      function sync(): void {
        head.dataset.recording = String(recording);
        recLabel.textContent = recording ? '正在录制人声' : '录制已暂停';
        setButtonLabel(recToggle, recording ? '暂停录制' : '继续录制');
        vocalSwitch.setAttribute('aria-pressed', String(originalVocal));
        setButtonLabel(vocalSwitch, originalVocal ? '原唱：开' : '伴唱模式');
        monitorSwitch.setAttribute('aria-pressed', String(earMonitor));
        setButtonLabel(monitorSwitch, earMonitor ? '耳返：开' : '耳返：关');
        timerEl.textContent = `00:${String(sec).padStart(2, '0')} / 03:48`;
        banner.textContent = `${originalVocal ? '导唱轨已切入（20ms 交叉淡化无爆音）' : '纯伴奏轨运行中 · 仅收录麦克风干声'} · ${earMonitor ? '低延迟耳返已开启' : '耳返已关闭'}`;
      }

      function resetTimer(): void {
        window.clearInterval(interval);
        if (recording) {
          interval = window.setInterval(() => {
            sec = (sec + 1) % 60;
            timerEl.textContent = `00:${String(sec).padStart(2, '0')} / 03:48`;
          }, 1000);
        }
      }

      vocalSwitch.addEventListener('click', () => { originalVocal = !originalVocal; sync(); });
      monitorSwitch.addEventListener('click', () => { earMonitor = !earMonitor; sync(); });
      recToggle.addEventListener('click', () => { recording = !recording; sync(); resetTimer(); });
      retakeBtn.addEventListener('click', () => { confirmBar.hidden = false; okRetake.focus(); });
      cancelRetake.addEventListener('click', () => { confirmBar.hidden = true; retakeBtn.focus(); });
      okRetake.addEventListener('click', () => {
        sec = 0;
        recording = true;
        confirmBar.hidden = true;
        sync();
        resetTimer();
        retakeBtn.focus();
      });

      sync();
      resetTimer();

      return {
        replay() {
          originalVocal = !originalVocal;
          sync();
        },
        destroy() { window.clearInterval(interval); },
      };
    },
  },
} satisfies DemoDefinition;
