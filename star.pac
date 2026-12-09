// STAR web through the SSH tunnel on localhost:1088, everything else direct
function FindProxyForURL(url, host) {
    if (dnsDomainIs(host, ".star.bnl.gov")) {
        return "SOCKS 127.0.0.1:1088; SOCKS5 127.0.0.1:1088; DIRECT";
    }
    return "DIRECT";
}
