const { Bot } = require('../../structures/client')

module.exports = {
    name: 'ready',

    /**
     * 
     * @param {Bot} client 
     */
    run: async (client) => {
        console.log(`Bot mis à jour - version ${client.version}`)
    }
}
