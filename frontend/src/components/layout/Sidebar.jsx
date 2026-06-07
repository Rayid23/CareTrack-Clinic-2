import React from 'react'
import { NavLink } from 'react-router-dom'

export default function Sidebar({ items }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">CT</div>
        <div className="sidebar-brand-text">
          <h1>CareTrack</h1>
          <span>Medical Records</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {(items || []).map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">CareTrack Clinic v2.0</div>
    </aside>
  )
}
