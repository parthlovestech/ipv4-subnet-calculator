# subnet_calculator.py
import sys

def ip_to_int(ip_parts):
    # Shifts each byte to its correct position in a 32-bit integer
    return (ip_parts[0] << 24) + (ip_parts[1] << 16) + (ip_parts[2] << 8) + ip_parts[3]

def int_to_ip(ip_int):
    # Extracts each byte using bitwise AND and shifts them back
    return f"{(ip_int >> 24) & 255}.{(ip_int >> 16) & 255}.{(ip_int >> 8) & 255}.{ip_int & 255}"

def main():
    try:
        # 1. Get user input
        ip_str = input("Enter IP address: ").strip()
        prefix_str = input("Enter prefix length: ").strip()

        # 2. Error Checking: Prefix
        if not prefix_str.isdigit():
            raise ValueError("Prefix length must be a number.")
        prefix = int(prefix_str)
        if prefix < 0 or prefix > 32:
            raise ValueError("Prefix length must be between 0 and 32.")

        # 3. Error Checking: IP Address
        parts = ip_str.split('.')
        if len(parts) != 4:
            raise ValueError("IP address must have 4 parts separated by dots.")
        
        ip_ints = []
        for p in parts:
            if not p.isdigit():
                raise ValueError("IP address parts must be numeric.")
            val = int(p)
            if val < 0 or val > 255:
                raise ValueError("IP address parts must be between 0 and 255.")
            ip_ints.append(val)

        # 4. Perform Bitwise Calculations
        ip_bin = ip_to_int(ip_ints)
        
        # Subnet Mask calculation (e.g., /24 -> 11111111.11111111.11111111.00000000)
        if prefix == 0:
            mask_bin = 0
        else:
            mask_bin = (0xFFFFFFFF << (32 - prefix)) & 0xFFFFFFFF
            
        # Subnet ID: Network bits kept, host bits set to 0
        subnet_bin = ip_bin & mask_bin
        
        # Broadcast: Network bits kept, host bits set to 1
        broadcast_bin = subnet_bin | (~mask_bin & 0xFFFFFFFF)
        
        # First and Last Hosts (accounting for /31 and /32 edge cases)
        if prefix == 32:
            first_host_bin = subnet_bin
            last_host_bin = subnet_bin
        elif prefix == 31:
            first_host_bin = subnet_bin
            last_host_bin = broadcast_bin
        else:
            first_host_bin = subnet_bin + 1
            last_host_bin = broadcast_bin - 1

        # 5. Output results formatting identically to the prompt
        print("\n")
        print(f"{'Subnet ID:':<19} {int_to_ip(subnet_bin)}")
        print(f"{'First host:':<19} {int_to_ip(first_host_bin)}")
        print(f"{'Last host:':<19} {int_to_ip(last_host_bin)}")
        print(f"{'Broadcast address:':<19} {int_to_ip(broadcast_bin)}")
        print(f"{'Subnet mask:':<19} {int_to_ip(mask_bin)}")

    except ValueError as e:
        print(f"\nError: {e}")
        print("Please restart the program and enter valid inputs.")

if __name__ == "__main__":
    main()