import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import algosdk from 'algosdk';
import './CampaignDetails.css';

function CampaignDetails({ isConnected, accountAddress, privateKey }) {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contributionAmount, setContributionAmount] = useState('');
  const [contributing, setContributing] = useState(false);
  const [contributionSuccess, setContributionSuccess] = useState(false);
  const [userContribution, setUserContribution] = useState(0);

  useEffect(() => {
    // In a real application, you would fetch campaign details from the blockchain
    // For demo purposes, we'll use mock data
    const fetchCampaignDetails = async () => {
      try {
        // This would be replaced with actual blockchain queries
        // For example, you could get the application state using the app ID
        
        // Mock data for demonstration
        const mockCampaigns = [
          {
            id: 1,
            title: 'Community Garden Project',
            description: 'Help us build a community garden in the downtown area. This project aims to create a sustainable green space where community members can grow their own food, learn about gardening, and connect with nature. The funds will be used for purchasing soil, seeds, tools, and building raised garden beds. We also plan to install a rainwater collection system and a small greenhouse for year-round growing.',
            goal: 5000000, // 5 Algos in microAlgos
            raised: 2500000, // 2.5 Algos in microAlgos
            deadline: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days from now
            creator: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789012345678',
            image: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
            contributors: 12,
            updates: [
              { date: '2023-05-01', content: 'We have secured the land for our community garden!' },
              { date: '2023-05-10', content: 'Initial soil testing has been completed. We are good to go!' }
            ]
          },
          {
            id: 2,
            title: 'Educational Scholarship Fund',
            description: 'Support students in need with scholarships for higher education. Our goal is to provide financial assistance to talented students from underprivileged backgrounds who wish to pursue degrees in STEM fields. Each scholarship will cover tuition, books, and living expenses for one academic year. We aim to support at least 5 students with the funds raised through this campaign.',
            goal: 10000000, // 10 Algos
            raised: 7500000, // 7.5 Algos
            deadline: Date.now() + 14 * 24 * 60 * 60 * 1000, // 14 days from now
            creator: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789012345678',
            image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
            contributors: 25,
            updates: [
              { date: '2023-04-15', content: 'We have partnered with three local universities!' },
              { date: '2023-05-05', content: 'First round of scholarship applications are now open.' }
            ]
          },
          {
            id: 3,
            title: 'Local Animal Shelter Support',
            description: 'Help us provide food and medical care for rescued animals. Our shelter currently houses over 50 dogs and cats that have been rescued from abandonment or abuse. The funds will be used to purchase quality food, provide veterinary care, and improve the living conditions at our facility. We also plan to launch a spay/neuter program to help control the local stray population.',
            goal: 3000000, // 3 Algos
            raised: 1200000, // 1.2 Algos
            deadline: Date.now() + 5 * 24 * 60 * 60 * 1000, // 5 days from now
            creator: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789012345678',
            image: 'https://images.unsplash.com/photo-1548681528-6a5c45b66b42?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1374&q=80',
            contributors: 8,
            updates: [
              { date: '2023-05-12', content: 'We rescued 5 new puppies this week!' }
            ]
          }
        ];
        
        const campaignData = mockCampaigns.find(c => c.id === parseInt(id));
        
        if (campaignData) {
          setCampaign(campaignData);
          
          // In a real app, you would fetch the user's contribution from the blockchain
          // For demo, we'll set a mock value if the user is connected
          if (isConnected) {
            setUserContribution(500000); // 0.5 Algos in microAlgos
          }
        } else {
          setError('Campaign not found');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching campaign details:', err);
        setError('Failed to load campaign details. Please try again later.');
        setLoading(false);
      }
    };

    fetchCampaignDetails();
  }, [id, isConnected]);

  // Format Algos from microAlgos
  const formatAlgos = (microAlgos) => {
    return (microAlgos / 1000000).toFixed(2);
  };

  // Calculate days remaining
  const calculateDaysRemaining = (deadline) => {
    const now = Date.now();
    const diff = deadline - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  // Calculate progress percentage
  const calculateProgress = (raised, goal) => {
    const progress = (raised / goal) * 100;
    return progress > 100 ? 100 : progress;
  };

  // Format date
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  // Handle contribution amount change
  const handleAmountChange = (e) => {
    setContributionAmount(e.target.value);
  };

  // Handle contribution submission
  const handleContribute = async (e) => {
    e.preventDefault();
    
    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }
    
    if (!contributionAmount || parseFloat(contributionAmount) <= 0) {
      setError('Please enter a valid contribution amount');
      return;
    }
    
    // Convert contribution to microAlgos
    const microAlgos = Math.floor(parseFloat(contributionAmount) * 1000000);
    
    setContributing(true);
    setError(null);
    
    try {
      // For demo purposes with test account approach
      console.log('Contributing to campaign with test account:', accountAddress);
      console.log('Contribution amount:', microAlgos, 'microAlgos');
      
      // In a real implementation, we would:
      // 1. Create algod client
      const algodServer = 'http://localhost:4001';
      const algodToken = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
      const algodClient = new algosdk.Algodv2(algodToken, algodServer, '');
      
      // 2. Get suggested parameters
      const suggestedParams = await algodClient.getTransactionParams().do();
      
      // 3. Create and sign transactions
      if (privateKey) {
        console.log('Using test account private key for signing');
        // Here we would use the privateKey to sign transactions
        // const appCallTxn = algosdk.makeApplicationNoOpTxn(...);
        // const paymentTxn = algosdk.makePaymentTxnWithSuggestedParams(...);
        // const txnGroup = algosdk.assignGroupID([appCallTxn, paymentTxn]);
        // const signedAppCallTxn = algosdk.signTransaction(appCallTxn, privateKey);
        // const signedPaymentTxn = algosdk.signTransaction(paymentTxn, privateKey);
        // const txId = await algodClient.sendRawTransaction([signedAppCallTxn.blob, signedPaymentTxn.blob]).do();
      }
      
      // Simulate API call for demo purposes
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update UI state
      setCampaign(prev => ({
        ...prev,
        raised: prev.raised + microAlgos,
        contributors: prev.contributors + 1
      }));
      
      setUserContribution(prev => prev + microAlgos);
      setContributionSuccess(true);
      setContributionAmount('');
      
      // Reset success message after 5 seconds
      setTimeout(() => {
        setContributionSuccess(false);
      }, 5000);
    } catch (err) {
      console.error('Error contributing to campaign:', err);
      setError('Failed to process contribution. Please try again.');
    } finally {
      setContributing(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading campaign details...</p>
      </div>
    );
  }

  if (error && !campaign) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <Link to="/" className="back-button">Back to Campaigns</Link>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="error-container">
        <h2>Campaign Not Found</h2>
        <p>The campaign you're looking for doesn't exist.</p>
        <Link to="/" className="back-button">Back to Campaigns</Link>
      </div>
    );
  }

  return (
    <div className="campaign-details-container">
      <div className="campaign-header">
        <div className="campaign-header-image">
          <img src={campaign.image} alt={campaign.title} />
        </div>
        <div className="campaign-header-content">
          <h1>{campaign.title}</h1>
          
          <div className="campaign-stats">
            <div className="stat-box">
              <span className="stat-value">{formatAlgos(campaign.raised)} ALGO</span>
              <span className="stat-label">raised of {formatAlgos(campaign.goal)} ALGO goal</span>
            </div>
            
            <div className="stat-box">
              <span className="stat-value">{calculateDaysRemaining(campaign.deadline)}</span>
              <span className="stat-label">days left</span>
            </div>
            
            <div className="stat-box">
              <span className="stat-value">{campaign.contributors}</span>
              <span className="stat-label">contributors</span>
            </div>
          </div>
          
          <div className="campaign-progress-container">
            <div 
              className="campaign-progress-bar" 
              style={{ width: `${calculateProgress(campaign.raised, campaign.goal)}%` }}
            ></div>
          </div>
          
          <div className="campaign-creator">
            <span>Created by: </span>
            <span className="creator-address">{`${campaign.creator.substring(0, 8)}...${campaign.creator.substring(campaign.creator.length - 8)}`}</span>
          </div>
        </div>
      </div>
      
      <div className="campaign-body">
        <div className="campaign-main">
          <div className="campaign-description">
            <h2>About This Campaign</h2>
            <p>{campaign.description}</p>
          </div>
          
          {campaign.updates && campaign.updates.length > 0 && (
            <div className="campaign-updates">
              <h2>Campaign Updates</h2>
              <div className="updates-list">
                {campaign.updates.map((update, index) => (
                  <div className="update-item" key={index}>
                    <div className="update-date">{update.date}</div>
                    <div className="update-content">{update.content}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        <div className="campaign-sidebar">
          <div className="contribution-card">
            <h3>Support this campaign</h3>
            
            {contributionSuccess && (
              <div className="success-message">
                <p>Thank you for your contribution!</p>
              </div>
            )}
            
            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}
            
            {userContribution > 0 && (
              <div className="user-contribution">
                <p>Your contribution: <strong>{formatAlgos(userContribution)} ALGO</strong></p>
              </div>
            )}
            
            <form onSubmit={handleContribute} className="contribution-form">
              <div className="form-group">
                <label htmlFor="amount">Amount (ALGO)</label>
                <div className="amount-input-container">
                  <input
                    type="number"
                    id="amount"
                    value={contributionAmount}
                    onChange={handleAmountChange}
                    placeholder="0.1"
                    min="0.1"
                    step="0.1"
                    disabled={contributing || !isConnected}
                  />
                  <span className="currency-label">ALGO</span>
                </div>
              </div>
              
              <button 
                type="submit" 
                className="contribute-button" 
                disabled={contributing || !isConnected}
              >
                {contributing ? 'Processing...' : 'Contribute'}
              </button>
            </form>
            
            {!isConnected && (
              <div className="wallet-warning">
                <p>Connect your wallet to contribute</p>
              </div>
            )}
          </div>
          
          <div className="deadline-card">
            <h3>Campaign Deadline</h3>
            <p className="deadline-date">{formatDate(campaign.deadline)}</p>
            <p className="deadline-note">Funds will only be released if the campaign reaches its goal by the deadline.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CampaignDetails;