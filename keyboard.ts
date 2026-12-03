import { useEffect, useRef, useState } from 'react';
import { Keyboard, TextInput, View } from 'react-native';

// Kibodi isifunike kisanduku cha kuandika, iwe Android inabana skrini yenyewe au la.
//
// Hatua 1 (`ref`): tunapima kibodi inafunika kiasi gani cha chini ya skrini hii, na kuweka nafasi hiyo chini.
// Hatua 2 (`barRef`, hiari): tukishaweka nafasi, tunapima tena KISANDUKU CHENYEWE mara kadhaa
// na kuongeza au kupunguza nafasi hadi kikae juu kidogo ya kibodi. Hii inasahihisha simu zinazoripoti kipimo kisicho sahihi.
export function useKbPad() {
  const ref = useRef<View>(null);
  const barRef = useRef<View>(null);
  const [pad, setPad] = useState(0);
  const [extra, setExtra] = useState(0);
  const [open, setOpen] = useState(false);
  const top = useRef<number | undefined>(undefined);
  const padRef = useRef(0);
  useEffect(() => { padRef.current = pad; }, [pad]);

  useEffect(() => {
    const timers: any[] = [];
    const clear = () => { while (timers.length) clearTimeout(timers.pop()); };
    const refine = () => {
      const kb = top.current;
      if (!barRef.current || typeof kb !== 'number') return;
      barRef.current.measureInWindow((_x: number, y: number, _w: number, h: number) => {
        const diff = Math.round(y + h - kb); // chanya: bado kimefichwa; hasi: kuna nafasi tupu
        if (diff > 2 || diff < -12) setExtra((e) => Math.max(-padRef.current, e + diff));
      });
    };
    const show = Keyboard.addListener('keyboardDidShow', (e: any) => {
      top.current = e && e.endCoordinates ? e.endCoordinates.screenY : undefined;
      setOpen(true);
      clear();
      timers.push(setTimeout(() => {
        const kb = top.current;
        if (!ref.current || typeof kb !== 'number') return;
        ref.current.measureInWindow((_x: number, y: number, _w: number, h: number) => setPad(Math.max(0, Math.round(y + h - kb))));
      }, 120));
      [320, 650, 1100].forEach((ms) => timers.push(setTimeout(refine, ms)));
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      clear(); top.current = undefined; setOpen(false); setPad(0); setExtra(0);
    });
    return () => { clear(); show.remove(); hide.remove(); };
  }, []);

  return { ref, barRef, open, pad: open ? Math.max(0, pad + extra) : 0 };
}

// Kisanduku kilichofunguliwa kikae juu ya kibodi ndani ya ScrollView (kwa fomu ndefu).
export function revealFocusedInput(scrollBy: (dy: number) => void) {
  const timers = [260, 560].map((ms) => setTimeout(() => {
    try {
      const f: any = (TextInput as any).State && (TextInput as any).State.currentlyFocusedInput ? (TextInput as any).State.currentlyFocusedInput() : null;
      if (!f || !f.measureInWindow) return;
      f.measureInWindow((_x: number, y: number, _w: number, h: number) => {
        const kbTop = lastKbTop;
        if (typeof kbTop !== 'number') return;
        const over = y + h + 24 - kbTop;
        if (over > 0) scrollBy(over);
      });
    } catch {}
  }, ms));
  return () => timers.forEach(clearTimeout);
}

let lastKbTop: number | undefined;
try {
  Keyboard.addListener('keyboardDidShow', (e: any) => { lastKbTop = e && e.endCoordinates ? e.endCoordinates.screenY : undefined; });
  Keyboard.addListener('keyboardDidHide', () => { lastKbTop = undefined; });
} catch {}
