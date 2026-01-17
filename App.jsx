import React from 'react';
import { useInstanceManager } from './InstanceManager';
import SphereScene from './SphereScene';
import './App.css';

function App() {
  const peers = useInstanceManager();
  const instanceCount = Object.keys(peers).length + 1;

  const openNewWindow = () => {
    window.open(window.location.href, '_blank', 'width=500,height=500');
  };

  const spawnMultiple = (count) => {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        window.open(window.location.href, '_blank', 'width=500,height=500');
      }, i * 100); // Stagger to avoid some browser throttling
    }
  };

  return (
    <div className="app-container">
      <div className="ui-overlay">
        <h1>Sphere Sync</h1>
        <p>Active Instances: {instanceCount}</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={openNewWindow}>Spawn New</button>
          <button onClick={() => spawnMultiple(4)}>Spawn 4</button>
        </div>
      </div>
      <SphereScene peers={peers} />
    </div>
  );
}

export default App;
