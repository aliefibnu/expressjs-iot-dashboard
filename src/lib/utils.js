import os from "os";

export function GetMyIp() {
  const networkInterfaces = os.networkInterfaces();
  let localIpAddress = "";

  for (const interfaceName in networkInterfaces) {
    const networkInterface = networkInterfaces[interfaceName];
    for (const addressInfo of networkInterface) {
      if (addressInfo.family === "IPv4" && !addressInfo.internal) {
        localIpAddress = addressInfo.address;
        break; // Found the first non-internal IPv4 address
      }
    }
    if (localIpAddress) {
      break;
    }
  }
  return localIpAddress;
}

export function GetIpHost() {
  const nets = os.networkInterfaces();
  const results = Object.create(null); // Or just '{}', an empty object

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
      // 'IPv4' is in Node <= 17, from 18 it's a number 4 or 6
      const familyV4Value = typeof net.family === "string" ? "IPv4" : 4;
      if (net.family === familyV4Value && !net.internal) {
        if (!results[name]) {
          results[name] = [];
        }
        results[name].push(net.address);
      }
    }
  }
  if (results["Local Area Connection* 4"]) {
    return results["Local Area Connection* 4"][0];
  } else {
    return "Device isn't host for a network";
  }
}
