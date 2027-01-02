/** Teclado MIDI de verdade, nos navegadores que oferecem Web MIDI. */

export const isMidiSupported = () => typeof navigator !== "undefined" && "requestMIDIAccess" in navigator;

/** Devolve quantos teclados há e uma função para desligar. Novos teclados entram sozinhos. */
export async function connectMidi(onPress: (midi: number) => void, onChange: (count: number) => void) {
  const access = await navigator.requestMIDIAccess();
  const listen = () => {
    access.inputs.forEach((input) => {
      input.onmidimessage = (event) => {
        const data = event.data;
        // 0x90 = tecla apertada; com intensidade zero, alguns teclados querem dizer "solta".
        if (data && (data[0] & 0xf0) === 0x90 && data[2] > 0) onPress(data[1]);
      };
    });
    onChange(access.inputs.size);
  };
  listen();
  access.onstatechange = listen;
  return () => {
    access.onstatechange = null;
    access.inputs.forEach((input) => {
      input.onmidimessage = null;
    });
  };
}
