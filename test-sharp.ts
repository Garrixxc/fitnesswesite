
import sharp from 'sharp';

async function test() {
    try {
        console.log('Testing sharp...');
        const buffer = Buffer.alloc(100); // Dummy buffer
        // Creating a small red dot image to see if sharp can process it
        const redDot = await sharp({
            create: {
                width: 10,
                height: 10,
                channels: 3,
                background: { r: 255, g: 0, b: 0 }
            }
        })
            .jpeg()
            .toBuffer();

        console.log('Sharp processed dummy image successfully. Buffer length:', redDot.length);
    } catch (err) {
        console.error('Sharp diagnostic error:', err);
    }
}

test();
