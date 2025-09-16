import qrcode
from PIL import Image
import io
import sys

def display_qr_code(uri):
    """
    Generate and display a QR code for the given URI.
    
    Args:
        uri (str): The URI to encode in the QR code.
    """
    # Generate QR code
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(uri)
    qr.make(fit=True)

    # Create an image from the QR Code
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Save to a temporary file and open it
    img_path = "pera_wallet_qr.png"
    img.save(img_path)
    
    print(f"QR code saved to {img_path}")
    print("Scan this QR code with your Pera Wallet app to connect.")
    
    # For terminal display (ASCII art)
    qr.print_ascii()
    
    return img_path