import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import algosdk from 'algosdk';
import './CreateCampaign.css';

// Algod client setup - using sandbox
const algodServer = 'http://localhost:4001';
const algodToken = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const algodClient = new algosdk.Algodv2(algodToken, algodServer, '');

function CreateCampaign({ isConnected, accountAddress, privateKey }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    goal: '',
    deadline: '',
    image: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }
    
    // Validate form
    if (!formData.title || !formData.description || !formData.goal || !formData.deadline) {
      setError('Please fill in all required fields');
      return;
    }
    
    // Convert goal to microAlgos
    const goalMicroAlgos = Math.floor(parseFloat(formData.goal) * 1000000);
    
    // Convert deadline to UNIX timestamp
    const deadlineDate = new Date(formData.deadline);
    const deadlineTimestamp = Math.floor(deadlineDate.getTime() / 1000);
    
    setLoading(true);
    setError(null);
    
    try {
      // Get suggested parameters for the transaction
      const suggestedParams = await algodClient.getTransactionParams().do();
      
      // For demo purposes with test account approach
      console.log('Creating campaign with test account:', accountAddress);
      console.log('Campaign details:', {
        title: formData.title,
        description: formData.description,
        goal: goalMicroAlgos,
        deadline: deadlineTimestamp
      });
      
      // In a real implementation, we would:
      // 1. Create application creation transaction
      // 2. Sign it with the private key (test account approach)
      // 3. Submit to the network
      // 4. Get the application ID
      
      if (privateKey) {
        console.log('Using test account private key for signing');
        // Here we would use the privateKey to sign transactions
        // const signedTxn = algosdk.signTransaction(txn, privateKey);
        // const txId = await algodClient.sendRawTransaction(signedTxn.blob).do();
      }
      
      // For now, simulate the contract deployment with a delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Redirect to home page after successful creation
      navigate('/');
    } catch (err) {
      console.error('Error creating campaign:', err);
      setError('Failed to create campaign. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate minimum date (today)
  const today = new Date();
  const minDate = today.toISOString().split('T')[0];

  return (
    <div className="create-campaign-container">
      <h1>Create a New Campaign</h1>
      
      {!isConnected && (
        <div className="wallet-warning">
          <p>You need to connect your wallet to create a campaign</p>
        </div>
      )}
      
      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="campaign-form">
        <div className="form-group">
          <label htmlFor="title">Campaign Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter a compelling title"
            required
            disabled={loading || !isConnected}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Campaign Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your campaign and why people should contribute"
            rows="5"
            required
            disabled={loading || !isConnected}
          ></textarea>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="goal">Funding Goal (ALGO) *</label>
            <input
              type="number"
              id="goal"
              name="goal"
              value={formData.goal}
              onChange={handleChange}
              placeholder="5.0"
              min="0.1"
              step="0.1"
              required
              disabled={loading || !isConnected}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="deadline">Campaign Deadline *</label>
            <input
              type="date"
              id="deadline"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              min={minDate}
              required
              disabled={loading || !isConnected}
            />
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="image">Campaign Image URL</label>
          <input
            type="url"
            id="image"
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            disabled={loading || !isConnected}
          />
        </div>
        
        <button 
          type="submit" 
          className="submit-button" 
          disabled={loading || !isConnected}
        >
          {loading ? 'Creating Campaign...' : 'Create Campaign'}
        </button>
      </form>
    </div>
  );
}

export default CreateCampaign;