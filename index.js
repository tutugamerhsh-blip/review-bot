require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    Collection
} = require("discord.js");

const fs = require("fs");

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

// Load commands
const commandFiles = fs.readdirSync("./commands").filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    client.commands.set(command.data.name, command);
}

client.once("ready", () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("interactionCreate", async (interaction) => {

    // Slash Commands
    if (interaction.isChatInputCommand()) {

        const command = client.commands.get(interaction.commandName);

        if (!command) return;

        try {
            await command.execute(interaction);
        } catch (err) {
            console.error(err);

            if (!interaction.replied) {
                await interaction.reply({
                    content: "❌ Something went wrong.",
                    ephemeral: true
                });
            }
        }

        return;
    }

    // Review Modal
    if (interaction.isModalSubmit()) {

        if (interaction.customId !== "reviewModal") return;

        const review = interaction.fields.getTextInputValue("review");
        const rating = interaction.fields.getTextInputValue("rating");

        if (isNaN(rating) || rating < 1 || rating > 5) {
            return interaction.reply({
                content: "❌ Rating must be between 1 and 5.",
                ephemeral: true
            });
        }

        const stars = "⭐".repeat(Number(rating));

        const reviewChannel = await client.channels.fetch(process.env.REVIEW_CHANNEL_ID);

        if (!reviewChannel) {
            return interaction.reply({
                content: "❌ Review channel not found.",
                ephemeral: true
            });
        }

        await reviewChannel.send({
            embeds: [
                {
                    color: 0x5865F2,
                    author: {
                        name: interaction.user.username,
                        icon_url: interaction.user.displayAvatarURL()
                    },
                    title: "📝 New Review",
                    description: review,
                    fields: [
                        {
                            name: "⭐ Rating",
                            value: stars,
                            inline: true
                        },
                        {
                            name: "👤 User",
                            value: `<@${interaction.user.id}>`,
                            inline: true
                        }
                    ],
                    footer: {
                        text: "Atyrix Cloud Reviews"
                    },
                    timestamp: new Date()
                }
            ]
        });

        await interaction.reply({
            content: "✅ Thank you! Your review has been submitted successfully.",
            ephemeral: true
        });

    }

});

client.login(process.env.TOKEN);