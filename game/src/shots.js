// Screenshot poses (?shot=cover|start|panel|end): real states reached by
// playing the chain, frozen so the maker can photograph the room honestly.
import { freshState, give, say } from './state.js';

export function poseState(name) {
  const s = freshState(0);
  s.lastProgressAt = 104; // poses are photographed 16s after progress: no hint yet
  if (name === 'start') {
    s.elapsed = 4;
    s.clicks = 0;
    return s;
  }
  // every later pose has walked the chain in order
  s.flags.coatSearched = true;
  s.flags.drawerOpen = true;
  give(s, 'smallKey');
  give(s, 'lamp');
  give(s, 'tag');
  s.flags.inkRevealed = true;
  s.weighed = { sun: 9, moon: 7, star: 3 };
  s.flags.allWeighed = true;
  s.scaleParcel = 'sun';
  if (name === 'cover') {
    s.selected = 'lamp';
    s.dials = ['SUN', 'MOON', 'WAVE'];
    s.elapsed = 187;
    s.clicks = 23;
    say(s, 'Violet ink: SAFE 19 · 42. Scale: SUN 9kg, MOON 7kg, STAR 3kg — heaviest first.', 0);
    return s;
  }
  s.flags.safeOpen = true;
  give(s, 'doorKey');
  give(s, 'letter');
  s.flags.letterRead = true;
  if (name === 'panel') {
    s.panel = 'dial';
    s.dials = ['SUN', 'MOON', 'WAVE'];
    s.selected = 'doorKey';
    s.elapsed = 264;
    s.clicks = 31;
    say(s, 'Safe open. The letter named 29 February. Now the seal dials, heaviest first.', 0);
    return s;
  }
  if (name === 'end') {
    s.dials = ['SUN', 'MOON', 'STAR'];
    s.flags.dialOpen = true;
    s.flags.doorpadOpen = true;
    s.flags.escaped = true;
    s.selected = 'doorKey';
    s.elapsed = 342;
    s.clicks = 41;
    s.hintsUsed = 0;
    say(s, 'The brass key turns like it remembers you. Dawn, wet pavement, freedom.', 0);
    return s;
  }
  return s;
}
