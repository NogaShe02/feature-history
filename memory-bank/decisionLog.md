# Decision Log

This file records architectural and implementation decisions using a list format.

2025-05-26 15:20:13 - Initial Memory Bank creation - documenting architectural decisions

## Decision

TypeScript-based data collection service with HTML dashboard architecture

## Rationale 

* TypeScript provides strong typing for Azure DevOps API interactions and data processing
* Separation of concerns between data collection service and visualization dashboard
* JSON file storage provides simple, portable data persistence without database complexity
* Single-page HTML application enables easy deployment and hosting

## Implementation Details

* Backend: Node.js/TypeScript service with modular components (ado-client, feature-timeline-collector, types, index)
* Frontend: Vanilla HTML/CSS/JavaScript dashboard with interactive timeline visualization
* Data format: Structured JSON with features array and metadata for efficient processing
* API integration: Azure DevOps REST API with Personal Access Token authentication