# IPv4 Subnet Calculator

A web-based networking utility for calculating IPv4 subnet
information using Python, Node.js, and JavaScript.

## Features

- IPv4 address and CIDR prefix validation
- Subnet mask calculation
- Network and broadcast address calculation
- First and last host address calculation
- Support for CIDR prefixes from /0 to /32
- Bitwise arithmetic for subnet calculations
- HTTP server with JSON responses
- Python and Node.js integration
- Automated integration tests

## Technologies

- Python
- Node.js
- JavaScript
- HTML
- HTTP and JSON
- Bitwise operations

## Requirements

- Python 3
- Node.js 18 or later
- No additional package installations required

## Getting Started

Start the HTTP server:

```bash
node server.js
```

Open the following address in your browser:

http://127.0.0.1:8080

Enter an IPv4 address and prefix length to calculate
the corresponding subnet information.

## Example

Input: 192.168.1.42/24

| Property | Result |
| --- | --- |
| Network Address | 192.168.1.0 |
| First Host | 192.168.1.1 |
| Last Host | 192.168.1.254 |
| Broadcast Address | 192.168.1.255 |
| Subnet Mask | 255.255.255.0 |

## Testing

Run the automated integration tests:

```bash
node test.js
```

Tests cover standard subnet calculations, edge cases,
invalid inputs, HTTP responses, and webpage delivery.

## Academic Context

Developed during CS331: Computer Networks at Colby College,
Fall 2026.