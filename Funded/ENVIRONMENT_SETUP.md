# Algorand Crowdfunding Application Setup

This guide provides instructions for setting up and using the Algorand crowdfunding application with a test account.

## Prerequisites

- Python 3.6 or higher
- pip (Python package manager)
- Algorand Sandbox (for local development) or access to TestNet/MainNet

## Step 1: Install Required Dependencies

Install the required Python packages:

```bash
pip install -r requirements.txt
```

## Step 2: Deploy the Crowdfunding Application

Run the deployment script:

```bash
python contracts/deploy.py
```

The script will:
1. Ask you to select a network (local, testnet, or mainnet)
2. Connect to the Algorand node
3. Generate a test account for you
4. Deploy the crowdfunding application
5. Initialize a sample campaign

## Step 3: Fund Your Test Account

If you selected TestNet, you'll need to fund your test account:

1. Copy the account address shown in the terminal
2. Visit the [Algorand TestNet Dispenser](https://bank.testnet.algorand.network/)
3. Paste your account address and request funds
4. Return to the terminal and press Enter to continue

## Troubleshooting

### Account Funding Issues

- If the TestNet Dispenser is not working, try again later
- Make sure you've copied the correct account address
- Check that you're using the TestNet Dispenser for TestNet accounts

### Transaction Issues

If transactions fail:

1. Ensure your account has sufficient Algos for the transactions
2. For TestNet, get TestNet Algos from the [Algorand TestNet Dispenser](https://bank.testnet.algorand.network/)

### Network Issues

If you encounter network-related issues:

1. For local development, ensure the Algorand Sandbox is running
2. For TestNet/MainNet, check your internet connection

## Important Notes

- The test account is generated for demonstration purposes only
- In a production environment, you would use a secure method to store and retrieve keys
- Never share your private keys or mnemonic phrases