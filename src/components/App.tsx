import { Component } from 'preact'
import { Router, Route } from './Router'
import { ROUTE_DEFINITIONS, type RouteComponent, type RouteId } from '../routes/routeMap'
import '../fonts.css'
import '../style.css'

export interface AppProps {
  url?: string
  resolveComponent: (id: RouteId) => RouteComponent | undefined
  loadComponent?: (id: RouteId) => Promise<RouteComponent>
  onPrefetch?: (path: string) => void
}

export class App extends Component<AppProps> {
  render() {
    const { url, resolveComponent, loadComponent, onPrefetch } = this.props

    return (
      <div class="app-root">
        <Router
          url={url}
          resolveComponent={resolveComponent}
          loadComponent={loadComponent}
          onPrefetch={onPrefetch}
        >
          {ROUTE_DEFINITIONS.map((def) => (
            <Route key={def.path} path={def.path} routeId={def.id} />
          ))}
        </Router>
      </div>
    )
  }
}
