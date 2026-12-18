import { site } from '../content/site'
import { learnHome } from '../content/learn'
import { isPublished } from './content'

/** 學習區沒放行時，導覽列不顯示「學習」。 */
export function visibleNav() {
  return site.nav.filter(i => i.to !== '/learn' || isPublished(learnHome.status))
}
