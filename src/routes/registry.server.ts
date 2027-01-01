import IndexRoute from './index'
import PreiseRoute from './preise'
import BlogRoute from './blog'
import BugsRoute from './bugs'
import DocsRoute from './docs'
import ThreeDRoute from './3d'
import ThreeDRecRoute from './3d_rec'
import AccountRoute from './account'
import OAuthAuthorizeRoute from './oauth-authorize'
import PrivacyPolicyRoute from './privacypolicy'
import TermsRoute from './terms'
import type { RouteComponent, RouteId } from './routeMap'

const SERVER_ROUTES: Record<RouteId, RouteComponent> = {
  index: IndexRoute,
  preise: PreiseRoute,
  blog: BlogRoute,
  bugs: BugsRoute,
  docs: DocsRoute,
  '3d': ThreeDRoute,
  '3d_rec': ThreeDRecRoute,
  account: AccountRoute,
  'oauth-authorize': OAuthAuthorizeRoute,
  privacypolicy: PrivacyPolicyRoute,
  terms: TermsRoute,
}

export function getServerRouteComponent(id: RouteId): RouteComponent {
  return SERVER_ROUTES[id]
}
