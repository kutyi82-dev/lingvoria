// A feladatok szerzői mintákból készülnek. A magyarázatok és az elfogadott alakok a leckéhez tartoznak.
export function lesson([id,title,topic,why,rules,table,examples,mistake,practice,quiz], level='A1') {
  return {id,title,topic,level,why,rules,table,examples,mistake,practice,quiz};
}
export const t=(type,prompt,answers,why,extra={})=>({type,prompt,answers,why,...extra});
