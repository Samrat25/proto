import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar({ isConnected, accountAddress, onConnect, onDisconnect }) {
  const [showForm, setShowForm] = useState(false);
  const [testAddress, setTestAddress] = useState('');
  const [testPrivateKey, setTestPrivateKey] = useState('');
  
  // Format account address for display
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 4)}...${address.substring(address.length - 4)}`;
  };
  
  // Handle test account connection
  const handleTestConnect = (e) => {
    e.preventDefault();
    if (testAddress && testPrivateKey) {
      onConnect(testAddress, testPrivateKey);
      setShowForm(false);
      setTestAddress('');
      setTestPrivateKey('');
    }
  };
  
  // Toggle form visibility
  const toggleForm = () => {
    setShowForm(!showForm);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Funded <span className="logo-highlight">Crowdfunding</span>
        </Link>

        <ul className="nav-menu">
          <li className="nav-item">
            <Link to="/" className="nav-link">Home</Link>
          </li>
          <li className="nav-item">
            <Link to="/create" className="nav-link">Create Campaign</Link>
          </li>
        </ul>

        <div className="wallet-section">
          {isConnected ? (
            <div className="wallet-info">
              <span className="wallet-address">{formatAddress(accountAddress)}</span>
              <button className="disconnect-button" onClick={onDisconnect}>
                Disconnect
              </button>
            </div>
          ) : (
            <div>
              {showForm ? (
                <form onSubmit={handleTestConnect} className="test-account-form">
                  <input
                    type="text"
                    placeholder="Account Address"
                    value={testAddress}
                    onChange={(e) => setTestAddress(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Private Key"
                    value={testPrivateKey}
                    onChange={(e) => setTestPrivateKey(e.target.value)}
                    required
                  />
                  <button type="submit" className="connect-button">Connect</button>
                  <button type="button" className="cancel-button" onClick={toggleForm}>Cancel</button>
                </form>
              ) : (
                <button className="connect-button" onClick={toggleForm}>
                  Connect Test Account
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;