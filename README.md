# 🐰 RabbitMQ Visual Simulator

An interactive visual simulator for learning RabbitMQ messaging concepts. Build, configure, and simulate message flows in your browser.

![RabbitMQ Simulator](https://img.shields.io/badge/RabbitMQ-Simulator-green)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## 🚀 Features

### Visual Editor
- **Infinite Canvas** with pan (Space + drag / middle mouse) and zoom (mouse wheel)
- **Grid System** with optional snap-to-grid
- **Drag & Drop** nodes with smooth movement
- **Connection Editor** with visual bezier curves

### Node Types
- **Producer** - Send messages to exchanges
- **Exchange** - Route messages (Direct, Fanout, Topic, Headers)
- **Queue** - Store messages for consumers
- **Consumer** - Process messages from queues

### Exchange Types
| Type | Description | Routing Logic |
|------|-------------|---------------|
| Direct | Exact key match | `routingKey === bindingKey` |
| Fanout | Broadcast | All bound queues |
| Topic | Wildcard patterns | `*` (one word), `#` (zero+) |
| Headers | Header matching | Key/value pairs |

### Simulation
- **Visual Message Animation** - Watch messages travel through your flow
- **ACK/NACK Support** - Auto or manual acknowledgment
- **Dead Letter Queue** - Handle failed messages
- **Real-time Stats** - Track message counts and status

### Productivity
- **Undo/Redo** (Ctrl+Z / Ctrl+Shift+Z)
- **Keyboard Shortcuts** - Full editor experience
- **Templates** - Pre-built patterns (Work Queue, Pub/Sub, etc.)
- **Multi-select** (Shift+click)
- **Duplicate** (Ctrl+D)

### Internationalization
- 🇺🇸 English (en-US)
- 🇧🇷 Português (pt-BR)
- 🇪🇸 Español (es-ES)

## 📁 Project Structure

```
rabbitmq-simulator/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx          # i18n layout
│   │   ├── page.tsx            # Main canvas
│   │   ├── learn/
│   │   │   └── page.tsx        # Educational content
│   │   └── globals.css
├── components/
│   ├── canvas/
│   │   ├── Canvas.tsx          # Main canvas component
│   │   ├── Grid.tsx            # Grid overlay
│   │   └── Viewport.tsx
│   ├── nodes/
│   │   ├── NodeWrapper.tsx
│   │   ├── ProducerNode.tsx
│   │   ├── ExchangeNode.tsx
│   │   ├── QueueNode.tsx
│   │   └── ConsumerNode.tsx
│   ├── connections/
│   │   └── ConnectionLine.tsx
│   ├── messages/
│   │   └── MessageBubble.tsx
│   ├── panels/
│   │   ├── Toolbar.tsx
│   │   └── PropertiesPanel.tsx
│   └── modals/
│       ├── TemplatesModal.tsx
│       └── SendMessageModal.tsx
├── lib/
│   ├── canvas/
│   │   ├── usePanZoom.ts       # Pan/zoom hook
│   │   └── geometry.ts         # Position utilities
│   └── simulation/
│       └── MessageEngine.ts    # Routing logic
├── state/
│   ├── store.ts                # Zustand store
│   └── types/
│       └── index.ts            # TypeScript types
├── i18n/
│   ├── request.ts
│   ├── routing.ts
│   └── locales/
│       ├── en-US.json
│       ├── pt-BR.json
│       └── es-ES.json
├── templates/
│   └── index.ts                # Pre-built diagrams
└── middleware.ts               # i18n middleware
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5
- **State**: Zustand + Immer
- **i18n**: next-intl
- **Styling**: Tailwind CSS
- **Persistence**: localStorage (via Zustand persist)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

```bash
# Navigate to project
cd rabbitmq-simulator

# Install dependencies
pnpm install

# Start development server
pnpm dev

# Open http://localhost:3000
```

### Build for Production

```bash
# Build
pnpm build

# Start production server
pnpm start

# Type check
pnpm type-check

# Lint
pnpm lint
```

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Space + Drag` | Pan canvas |
| `Mouse Wheel` | Zoom in/out |
| `Delete` | Delete selected |
| `Ctrl/Cmd + D` | Duplicate |
| `Ctrl/Cmd + Z` | Undo |
| `Ctrl/Cmd + Shift + Z` | Redo |
| `Ctrl/Cmd + 0` | Reset zoom |
| `Shift + Click` | Multi-select |
| `Esc` | Deselect all |

## 📚 Templates

### Work Queue
One producer, one queue, multiple consumers for load balancing.

### Pub/Sub (Fanout)
Broadcast messages to all subscribers.

### Direct Routing
Route by exact routing key match.

### Topic Routing
Route by wildcard patterns (`*` and `#`).

### Headers Routing
Route by header key/value pairs.

## 🎓 Learn More

Visit `/learn` for educational content about:
- Producers, Exchanges, Queues, Consumers
- Exchange types and routing
- Bindings and routing keys
- ACK/NACK patterns
- Dead Letter Queues

## 🏗️ Architecture Decisions

### Why Custom Canvas (not React Flow)?
- Full control over rendering and animations
- Smaller bundle size (~50KB saved)
- Easier to implement RabbitMQ-specific features
- More transparent for educational purposes

### Why Zustand?
- Minimal boilerplate vs Redux
- Built-in persist middleware
- Great TypeScript support
- Small bundle (~1KB)

### Why next-intl?
- First-class App Router support
- File-based translations
- Locale prefix in URLs
- Middleware for detection

## 💾 Data Persistence

The simulator automatically saves to localStorage:
- Diagram (nodes, connections)
- Viewport settings
- Grid preferences
- Simulation settings

Data is persisted under the key `rabbitmq-simulator`.

## 🔮 Future Enhancements

- [ ] Mini-map for large diagrams
- [ ] Message payload inspector
- [ ] Export/Import diagrams (JSON)
- [ ] Clustering simulation
- [ ] Performance metrics
- [ ] More templates
- [ ] Tutorial mode

## 📄 License

MIT

## 🙏 Acknowledgments

- [RabbitMQ](https://www.rabbitmq.com/) - The inspiration
- [Next.js](https://nextjs.org/) - The framework
- [Zustand](https://zustand-demo.pmnd.rs/) - State management

---

Built with ❤️ for learning RabbitMQ concepts visually.
