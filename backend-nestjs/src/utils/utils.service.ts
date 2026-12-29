import { Injectable } from '@nestjs/common';
import * as os from 'os';

@Injectable()
export class UtilsService {
    /**
     * Retrieves the machine's local network IPv4 address.
     * Iterates over all network interfaces and returns the first non-internal
     * IPv4 address found. This is useful for displaying the network-accessible URL when the server starts.
     * @returns {string} The detected IPv4 address, or `"0.0.0.0"` if none found.
     */
    _getLocalNetworkIP(): string {
        const interfaces = os.networkInterfaces();
        for (const name of Object.keys(interfaces)) {
            for (const net of interfaces[name] || []) {
                // Skip internal (127.0.0.1) and non-IPv4 values
                if (net?.family === 'IPv4' && !net?.internal) {
                    return net.address;
                }
            }
        }
        return '0.0.0.0';
    }
}
