param location string = resourceGroup().location
param appNamePrefix string = 'finflow'
param dockerHubUsername string
@secure()
param mongoUri string
@secure()
param jwtSecret string

var appServicePlanName = '${appNamePrefix}-asp'
var webAppName = '${appNamePrefix}-app-${uniqueString(resourceGroup().id)}'

resource appServicePlan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: appServicePlanName
  location: location
  sku: {
    name: 'B1' // Basic Tier supports custom Linux containers
    tier: 'Basic'
  }
  kind: 'linux'
  properties: {
    reserved: true
  }
}

resource webApp 'Microsoft.Web/sites@2023-12-01' = {
  name: webAppName
  location: location
  kind: 'app,linux,container'
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'DOCKER|${dockerHubUsername}/finflow-frontend:latest'
      alwaysOn: true
      appSettings: [
        {
          name: 'WEBSITES_PORT'
          value: '80'
        }
        {
          name: 'DOCKER_REGISTRY_SERVER_URL'
          value: 'https://index.docker.io/v1'
        }
        {
          name: 'MONGO_URI'
          value: mongoUri
        }
        {
          name: 'JWT_SECRET'
          value: jwtSecret
        }
      ]
    }
  }
}

output webAppUrl string = 'https://${webApp.properties.defaultHostName}'
