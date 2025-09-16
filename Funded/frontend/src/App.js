import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Components
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CreateCampaign from './pages/CreateCampaign';
import CampaignDetails from './pages/CampaignDetails';

function App() {
  const [accountAddress, setAccountAddress] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [privateKey, setPrivateKey] = useState(null);

  useEffect(() => {
    // Check if we have stored account info in localStorage
    const storedAccount = localStorage.getItem('testAccount');
    if (storedAccount) {
      const account = JSON.parse(storedAccount);
      setAccountAddress(account.address);
      setPrivateKey(account.privateKey);
      setIsConnected(true);
    }
  }, []);
  
  // Function to handle test account connection
  const handleConnectTestAccount = (address, privKey) => {
    setAccountAddress(address);
    setPrivateKey(privKey);
    setIsConnected(true);
    localStorage.setItem('testAccount', JSON.stringify({ address, privateKey: privKey }));
  };

  // Function to handle disconnection
  const handleDisconnectTestAccount = () => {
    setAccountAddress(null);
    setPrivateKey(null);
    setIsConnected(false);
    localStorage.removeItem('testAccount');
  };
  
      return (
    <Router>
      <div className="App">
        <Navbar 
          isConnected={isConnected} 
          accountAddress={accountAddress} 
          onConnect={(address, privKey) => handleConnectTestAccount(address, privKey)} 
          onDisconnect={handleDisconnectTestAccount} 
        />
        <div className="container">
          <Routes>
            <Route path="/" element={
              <Home 
                accountAddress={accountAddress} 
                privateKey={privateKey}
                isConnected={isConnected} 
                connectAccount={handleConnectTestAccount}
              />
            } />
            <Route 
              path="/create" 
              element={
                <CreateCampaign 
                  isConnected={isConnected} 
                  accountAddress={accountAddress} 
                  privateKey={privateKey}
                />
              } 
            />
            <Route 
              path="/campaign/:id" 
              element={
                <CampaignDetails 
                  isConnected={isConnected} 
                  accountAddress={accountAddress} 
                  privateKey={privateKey}
                />
              } 
            />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;