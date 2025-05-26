# Product Context

This file provides a high-level overview of the project and the expected product that will be created. Initially it is based upon feature-timeline-architecture.md and all other available project-related information in the working directory. This file is intended to be updated as the project evolves, and should be used to inform all other modes of the project's goals and context.

2025-05-26 15:19:22 - Initial Memory Bank creation based on feature-timeline-architecture.md

## Project Goal

Create a comprehensive Feature History Dashboard that collects, processes, and visualizes Azure DevOps feature timelines to provide insights into feature development lifecycle and performance metrics.

## Key Features

* **Data Collection Service**: TypeScript-based service that fetches feature data from Azure DevOps API using Personal Access Tokens
* **State Transition Tracking**: Monitors and records feature state changes, board column movements, and transition durations
* **Interactive Dashboard**: Web-based visualization interface with filtering, sorting, and real-time statistics
* **Timeline Visualization**: Interactive timeline display with state transition markers and hover tooltips
* **Multi-dimensional Analysis**: Filter by product area, current state, date ranges, and sort by various metrics
* **Theme Support**: Dark/light theme toggle with responsive design
* **Performance Optimization**: Parallel processing, efficient data structures, and client-side caching

## Overall Architecture

**Two-Component System:**
1. **Backend Data Collection**: 
   - `ado-client.ts` - Azure DevOps API communication with authentication and rate limiting
   - `feature-timeline-collector.ts` - Feature data processing and state transition analysis
   - `types.ts` - TypeScript interfaces and type definitions
   - `index.ts` - Main orchestration and entry point

2. **Frontend Visualization**:
   - `feature-dash.html` - Single-page web application with interactive timeline visualization

**Data Flow**: ADO API → Data Collection Service → JSON Storage (`feature-timelines.json`) → Dashboard Visualization

**Core Data Structure**: Features with transition arrays tracking timestamp, state changes, column movements, duration, comments, and change authors.