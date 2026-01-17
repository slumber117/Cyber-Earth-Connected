import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const CHANNEL_NAME = 'sphere_app_channel';
const HEARTBEAT_INTERVAL = 100; // Faster updates for smooth movement
const PEER_TIMEOUT = 500; // Faster timeout

export function useInstanceManager() {
    const [peers, setPeers] = useState({});
    const [myId] = useState(() => uuidv4());

    useEffect(() => {
        const channel = new BroadcastChannel(CHANNEL_NAME);
        const peerMap = new Map();

        const getWindowInfo = () => ({
            id: myId,
            timestamp: Date.now(),
            x: window.screenX,
            y: window.screenY,
            width: window.innerWidth,
            height: window.innerHeight,
            // Center of the window in screen coordinates
            centerX: window.screenX + window.innerWidth / 2,
            centerY: window.screenY + window.innerHeight / 2,
        });

        // Broadcast presence
        const heartbeat = () => {
            channel.postMessage({ type: 'heartbeat', ...getWindowInfo() });
        };

        // Initial heartbeat
        heartbeat();
        const heartbeatTimer = setInterval(heartbeat, HEARTBEAT_INTERVAL);

        // Listen for peers
        channel.onmessage = (event) => {
            const { type, id, timestamp, ...data } = event.data;
            if (type === 'heartbeat' && id !== myId) {
                peerMap.set(id, { timestamp, ...data });
                updatePeers();
            }
        };

        // Cleanup stale peers
        const cleanupTimer = setInterval(() => {
            const now = Date.now();
            let changed = false;
            for (const [id, data] of peerMap.entries()) {
                if (now - data.timestamp > PEER_TIMEOUT) {
                    peerMap.delete(id);
                    changed = true;
                }
            }
            if (changed) updatePeers();
        }, HEARTBEAT_INTERVAL);

        function updatePeers() {
            // Convert Map to Object for easier consumption
            const peersObj = {};
            peerMap.forEach((value, key) => {
                peersObj[key] = value;
            });
            setPeers(peersObj);
        }

        return () => {
            clearInterval(heartbeatTimer);
            clearInterval(cleanupTimer);
            channel.close();
        };
    }, [myId]);

    return peers;
}
