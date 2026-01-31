# Disktroline - Enterprise P2P File Transfer

Disktroline is a high-performance, secure, peer-to-peer file transfer application designed for enterprise environments. It leverages WebRTC for direct, limitless file sharing without storing data on intermediate servers.

## Features

*   **Peer-to-Peer Architecture**: Direct browser-to-browser transfer using WebRTC.
*   **Security First**: End-to-end encryption (AES-256 GCM) with PAKE-based authentication.
*   **Unlimited Speed**: Transfers happen over the local network (LAN) when possible, or via direct internet connection, limited only by your bandwidth.
*   **Enterprise Branding**: High-precision transfer metrics and professional UI.
*   **Cross-Platform**: Works on any modern web browser.
*   **Quota Management**: Free tier limits and premium upgrades.

## Tech Stack

*   **Frontend**: Next.js 16 (Turbopack), Tailwind CSS, Framer Motion, Zustand.
*   **Backend (Signaling)**: Go (Fiber, WebSocket) for signaling and room management.
*   **Transport**: WebRTC (RTCPeerConnection, RTCDataChannel).

## Getting Started

### Prerequisites

*   Node.js 18+
*   Go 1.21+ (for backend)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Jaywantadh/Disktroline.git
    cd Disktroline
    ```

2.  **Start the Signaling Server:**
    ```bash
    cd server
    go run main.go
    ```
    The server runs on `http://localhost:8080`.

3.  **Start the Frontend:**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    The app runs on `http://localhost:3000`.

## Architecture

*   **`frontend/`**: The Next.js application containing the UI and P2P logic (`src/lib/p2p`).
*   **`server/`**: The Go websocket server that handles the initial signaling handshake.
*   **`asset/`**: (Ignored) Contains raw assets and design files.

## Contributing

1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/amazing-feature`).
3.  Commit your changes (`git commit -m 'Add some amazing feature'`).
4.  Push to the branch (`git push origin feature/amazing-feature`).
5.  Open a Pull Request.

## License

[MIT License](LICENSE)
