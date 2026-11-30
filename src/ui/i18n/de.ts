// German strings (docs/ui.md §9). Typed against the English dictionary, split into parts/.

import { deApp } from './parts/deApp';
import { deGame } from './parts/deGame';
import { dePanels } from './parts/dePanels';
import { deAnalysis } from './parts/deAnalysis';
import { deTutorial } from './parts/deTutorial';
import { deTutorialBasics } from './parts/deTutorialBasics';
import { deTutorialLessons } from './parts/deTutorialLessons';
import { deLog } from './parts/deLog';
import type { Dict } from './en';

export const de: Dict = { ...deApp, ...deGame, ...dePanels, ...deLog, ...deAnalysis, ...deTutorial, ...deTutorialBasics, ...deTutorialLessons };
