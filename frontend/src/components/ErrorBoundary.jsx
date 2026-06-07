import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  componentDidCatch(error, info) { console.error('ErrorBoundary caught', error, info) }
  render() {
    if (this.state.hasError) {
      return (
        <div className="card">
          <h3>Something went wrong</h3>
          <p>There was an error rendering this view. Try refreshing the page or contact support.</p>
        </div>
      )
    }
    return this.props.children
  }
}
