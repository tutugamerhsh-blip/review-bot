const {
    SlashCommandBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require("discord.js");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("review")
        .setDescription("Leave a review"),

    async execute(interaction) {

        const modal = new ModalBuilder()
            .setCustomId("reviewModal")
            .setTitle("Leave a Review");

        const reviewInput = new TextInputBuilder()
            .setCustomId("review")
            .setLabel("Your Review")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder("Tell us about your experience...")
            .setRequired(true);

        const ratingInput = new TextInputBuilder()
            .setCustomId("rating")
            .setLabel("Rating (1-5)")
            .setStyle(TextInputStyle.Short)
            .setPlaceholder("5")
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(reviewInput),
            new ActionRowBuilder().addComponents(ratingInput)
        );

        await interaction.showModal(modal);

    }

};