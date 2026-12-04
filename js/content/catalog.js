import {en} from './en.js';
import {de} from './de.js';
import {enA2} from './en-a2.js';
import {deA2} from './de-a2.js';
import {enrichLessons} from './a1-notes.js';
import {enExtra,deExtra} from './a2-extra.js';
import {enStudio,deStudio} from './studio-lessons.js';
import {enB1} from './en-b1.js';
import {enB2} from './en-b2.js';
import {deB1} from './de-b1.js';
import {deB2} from './de-b2.js';
import {enC1} from './en-c1.js';
import {deC1} from './de-c1.js';
export const catalog = {en:[...enrichLessons('en',en),...enA2,...enExtra,...enStudio,...enB1.lessons,...enB2.lessons,...enC1.lessons],de:[...enrichLessons('de',de),...deA2,...deExtra,...deStudio,...deB1.lessons,...deB2.lessons,...deC1.lessons]};
export const advancedAssessment={en:[...enB1.assessment,...enB2.assessment,...enC1.assessment],de:[...deB1.assessment,...deB2.assessment,...deC1.assessment]};
export const languages = {en:'Angol',de:'Német'};
export const levels = ['A0','A1','A2','B1','B2','C1'];
export const tools = {
  en:{title:'Interaktív idővonal',items:[
    ['Múlt','past','I worked yesterday.','Tegnap dolgoztam. A lezárt eseményt a past simple fejezi ki.'],
    ['Szokás','present','I work on Mondays.','Hétfőnként dolgozom. Az ismétlődést egyszerű jelen jelöli.'],
    ['Éppen most','continuous','I am working now.','Épp dolgozom. A be + -ing a folyamatot emeli ki.'],
    ['Terv','going-to','I am going to work tomorrow.','Holnap dolgozni fogok. A going to előzetes tervet jelez.']]},
  de:{title:'Eset- és szórendi szemléltetés',items:[
    ['Alanyeset','articles','Der Mann liest.','A der Mann az alany.'],
    ['Tárgyeset','acc','Ich sehe den Mann.','A den Mann a közvetlen tárgy.'],
    ['Részes eset','dat','Ich helfe dem Mann.','A helfen részes esetet kér.'],
    ['Második hely','v2','Heute | liest | der Mann.','A ragozott ige a második mondatrészi helyen áll.'],
    ['Mondatkeret','modal','Er | kann | heute | lesen.','A ragozott kann és a lesen alapalak mondatkeretet alkot.']]}
};
