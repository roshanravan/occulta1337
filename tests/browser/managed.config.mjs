import config from '../../playwright.config.mjs'

// run_local.py owns the server process and always waits for it to exit.
export default {...config, testDir:'.', webServer:undefined}
