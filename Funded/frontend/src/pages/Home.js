import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import algosdk from 'algosdk';
import './Home.css';

function Home({ accountAddress, privateKey, isConnected, connectAccount }) {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // If we don't have a test account yet, let's create one for demo purposes
    if (!isConnected && !accountAddress) {
      createTestAccount();
    }
    
    // Fetch campaigns from the deployed contract
    fetchCampaigns();
  }, [isConnected, accountAddress]);

  const createTestAccount = () => {
    try {
      // Generate a test account
      const account = algosdk.generateAccount();
      const address = account.addr;
      const privateKey = algosdk.secretKeyToMnemonic(account.sk);
      
      console.log('Created test account:', address);
      
      // Connect with the test account
      connectAccount(address, privateKey);
    } catch (error) {
      console.error('Error creating test account:', error);
      setError('Failed to create test account');
    }
  };

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      
      // For demo purposes, let's create some sample campaigns
      const sampleCampaigns = [
        {
          id: '1',
          title: 'Community Garden Project',
          description: 'Help us build a community garden in the neighborhood.',
          goal: 1000,
          raised: 450,
          creator: 'ABCDEF123456789',
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          title: 'Local School Supplies',
          description: 'Raising funds to provide school supplies for underprivileged children.',
          goal: 2500,
          raised: 1200,
          creator: 'GHIJKL987654321',
          deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          title: 'Animal Shelter Renovation',
          description: 'Help us renovate the local animal shelter to improve conditions for rescued animals.',
          goal: 5000,
          raised: 3200,
          creator: accountAddress || 'MNOPQR456789123',
          deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];
      
      setCampaigns(sampleCampaigns);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      setError('Failed to fetch campaigns');
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const calculateProgress = (raised, goal) => {
    return Math.min((raised / goal) * 100, 100);
  };

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading">Loading campaigns...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-container">
        <div className="error">{error}</div>
        <button onClick={fetchCampaigns} className="retry-button">Retry</button>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="hero-section">
        <h1>Welcome to Funded</h1>
        <p>A decentralized crowdfunding platform built on Algorand</p>
        {isConnected ? (
          <Link to="/create" className="create-campaign-button">
            Create Campaign
          </Link>
        ) : (
          <div className="connect-prompt">
            Connect your wallet to create or fund campaigns
          </div>
        )}
      </div>

      <div className="campaigns-section">
        <h2>Active Campaigns</h2>
        {campaigns.length === 0 ? (
          <div className="no-campaigns">No active campaigns found</div>
        ) : (
          <div className="campaigns-grid">
            {campaigns.map((campaign) => (
              <div key={campaign.id} className="campaign-card">
                <h3>{campaign.title}</h3>
                <p className="campaign-description">{campaign.description}</p>
                <div className="campaign-progress">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${calculateProgress(campaign.raised, campaign.goal)}%` }}
                  ></div>
                </div>
                <div className="campaign-stats">
                  <div className="stat">
                    <span className="stat-label">Raised:</span>
                    <span className="stat-value">{campaign.raised} ALGO</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Goal:</span>
                    <span className="stat-value">{campaign.goal} ALGO</span>
                  </div>
                </div>
                <div className="campaign-footer">
                  <div className="deadline">
                    <span className="deadline-label">Deadline:</span>
                    <span className="deadline-value">{formatDate(campaign.deadline)}</span>
                  </div>
                  <Link to={`/campaign/${campaign.id}`} className="view-details-button">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;