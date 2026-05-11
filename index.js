const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, EmbedBuilder } = require('discord.js');
require('dotenv').config();

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent
    ] 
});

const PREFIX = "."; 
const SAHIBIN_ID = "1421879248519430164"; // Buraya tırnak içine kendi ID'ni yaz

client.once('ready', () => {
    console.log(`${client.user.tag} aktif! Formlar artık DM'ye iletilecek.`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'panel') {
        const embed = new EmbedBuilder()
            .setTitle('Form Paneli')
            .setDescription('EGM ÜZERİNDEN İHBAR GÖNDERMEK İÇİN BUTONA TIKLAYINIZ')
            .setColor(0x00FF00)
            .setFooter({ text: 'made by @kahverengigozleri' });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('form_ac_btn')
                .setLabel('Formu Doldur')
                .setStyle(ButtonStyle.Success)
                .setEmoji('📝')
        );

        await message.reply({ embeds: [embed], components: [row] });
    }
});

client.on('interactionCreate', async (interaction) => {
    if (interaction.isButton() && interaction.customId === 'form_ac_btn') {
        const modal = new ModalBuilder()
            .setCustomId('ana_form')
            .setTitle('Bilgi Formu');

        const ilk = new TextInputBuilder()
            .setCustomId('input_1').setLabel("HEDEF KİŞİNİN ADI SOYADI").setStyle(TextInputStyle.Short).setRequired(true);
        const ikinci = new TextInputBuilder()
            .setCustomId('input_2').setLabel("OLAYIN OLDUĞU ADRES KONUM").setStyle(TextInputStyle.Short).setRequired(true);
        const ucuncu = new TextInputBuilder()
            .setCustomId('input_3').setLabel("İHBAR KONUSU").setStyle(TextInputStyle.Paragraph).setRequired(true);
        const dorduncu = new TextInputBuilder()
            .setCustomId('input_4').setLabel("İHBAR DETAYI").setStyle(TextInputStyle.Short).setRequired(false);

        modal.addComponents(
            new ActionRowBuilder().addComponents(ilk),
            new ActionRowBuilder().addComponents(ikinci),
            new ActionRowBuilder().addComponents(ucuncu),
            new ActionRowBuilder().addComponents(dorduncu)
        );

        await interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'ana_form') {
        const i1 = interaction.fields.getTextInputValue('input_1');
        const i2 = interaction.fields.getTextInputValue('input_2');
        const i3 = interaction.fields.getTextInputValue('input_3');
        const i4 = interaction.fields.getTextInputValue('input_4') || "Boş Bırakıldı";

        // SANA GELECEK DM MESAJI (Embed formatında)
        const dmEmbed = new EmbedBuilder()
            .setTitle('🔔 Yeni Form Gönderildi!')
            .setColor(0xFFA500)
            .addFields(
                { name: 'Gönderen Kullanıcı', value: `${interaction.user.tag} (${interaction.user.id})` },
                { name: '1. Bilgi', value: i1 },
                { name: '2. Bilgi', value: i2 },
                { name: '3. Bilgi', value: i3 },
                { name: '4. Bilgi', value: i4 }
            )
            .setTimestamp()
            .setFooter({ text: 'made by @kahverengigozleri' });

        try {
            // Sahibine DM gönder
            const owner = await client.users.fetch(SAHIBIN_ID);
            await owner.send({ embeds: [dmEmbed] });

            // Kullanıcıya onay ver
            await interaction.reply({ 
                content: `✅ Formun başarıyla yetkiliye iletildi!`, 
                ephemeral: true 
            });
        } catch (error) {
            console.error("DM gönderilirken hata oluştu:", error);
            await interaction.reply({ 
                content: `❌ Form iletilirken bir hata oluştu. Lütfen yöneticinin DM'lerinin açık olduğundan emin olun.`, 
                ephemeral: true 
            });
        }
    }
});

client.login(process.env.TOKEN);