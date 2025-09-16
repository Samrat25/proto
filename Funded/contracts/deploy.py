import json
from algosdk import account, mnemonic, transaction
from algosdk.v2client import algod
from algosdk.atomic_transaction_composer import AccountTransactionSigner
from crowdfunding import app

# Connect to Algorand node
def get_algod_client(network="testnet"):
    if network == "local":
        # For local development with sandbox
        algod_address = "http://localhost:4001"
        algod_token = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    elif network == "testnet":
        # For TestNet
        algod_address = "https://testnet-api.algonode.cloud"
        algod_token = ""
    else:
        # For MainNet
        algod_address = "https://mainnet-api.algonode.cloud"
        algod_token = ""
    
    return algod.AlgodClient(algod_token, algod_address)

# Create or recover an account
def get_account():
    # For testing, we'll create a new account
    # In production, you would use a secure method to store and retrieve keys
    print("Creating a test account...")
    private_key, address = account.generate_account()
    print(f"Created account: {address}")
    
    # Fund the account on TestNet using the dispenser
    print("\nIMPORTANT: For TestNet, fund this account using the Algorand TestNet Dispenser:")
    print("https://bank.testnet.algorand.network/")
    print(f"Account address: {address}")
    input("Press Enter after funding the account to continue...")
    
    return private_key, address

# Deploy the application
def deploy_app(network="testnet"):
    # Get client and account
    client = get_algod_client(network)
    private_key, address = get_account()
    
    # Create a signer for the account
    signer = AccountTransactionSigner(private_key)
    
    # Check account balance
    account_info = client.account_info(address)
    print(f"Account balance: {account_info['amount']} microAlgos")
    
    # Get suggested parameters
    sp = client.suggested_params()
    
    # Create the application
    from beaker import client as beaker_client
    app_client = beaker_client.ApplicationClient(
        client=client,
        app=app,
        sender=address,
        signer=signer
    )
    
    # Deploy the application
    print("Deploying application...")
    app_id, app_addr, txid = app_client.create()
    print(f"Deployed application with ID: {app_id}")
    print(f"Application address: {app_addr}")
    
    # Fund the application with minimum balance
    fund_txn = transaction.PaymentTxn(
        sender=address,
        sp=sp,
        receiver=app_addr,
        amt=200000  # 0.2 Algos for minimum balance
    )
    
    # Sign and send the transaction
    print("Funding application...")
    signed_fund_txn = fund_txn.sign(private_key)
    client.send_transaction(signed_fund_txn)
    
    # Wait for confirmation
    transaction.wait_for_confirmation(client, signed_fund_txn.get_txid())
    print(f"Funded application with 0.2 Algos")
    
    # Save app info to file
    app_info = {
        "app_id": app_id,
        "app_address": app_addr,
        "creator_address": address
    }
    
    with open("app_info.json", "w") as f:
        json.dump(app_info, f, indent=2)
    
    return app_client, private_key, address

# Initialize a campaign
def initialize_campaign(app_client, private_key, address):
    # Campaign details
    title = "My First Crowdfunding Campaign"
    description = "This is a test campaign for the Algorand crowdfunding application."
    goal = 5000000  # 5 Algos
    
    # Set deadline to 1 day from now
    import time
    deadline = int(time.time()) + 86400  # 24 hours
    
    # Initialize the campaign
    print("Initializing campaign...")
    result = app_client.call(
        "initialize",
        sender=address,
        title=title,
        description=description,
        goal=goal,
        deadline=deadline
    )
    
    print(f"Initialized campaign: {title}")
    print(f"Goal: {goal / 1000000} Algos")
    print(f"Deadline: {time.ctime(deadline)}")
    
    return result

# Main function
def main():
    print("Deploying Crowdfunding Application...")
    network = input("Select network (local, testnet, mainnet) [default: testnet]: ").lower() or "testnet"
    app_client, private_key, address = deploy_app(network)
    
    print("\nInitializing Campaign...")
    initialize_campaign(app_client, private_key, address)
    
    print("\nDeployment complete!")
    print(f"Your account address: {address}")
    print("Save your account information securely for future use.")

if __name__ == "__main__":
    main()