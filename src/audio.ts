export class CityAudio {
  private context?: AudioContext
  private master?: GainNode

  start() {
    if (this.context) return
    this.context = new AudioContext()
    this.master = this.context.createGain(); this.master.gain.value = .035; this.master.connect(this.context.destination)
    const traffic = this.context.createOscillator(); traffic.type = 'sawtooth'; traffic.frequency.value = 54
    const trafficFilter = this.context.createBiquadFilter(); trafficFilter.type = 'lowpass'; trafficFilter.frequency.value = 180
    traffic.connect(trafficFilter).connect(this.master); traffic.start()
    const air = this.context.createOscillator(); air.type = 'sine'; air.frequency.value = 110
    const airGain = this.context.createGain(); airGain.gain.value = .23; air.connect(airGain).connect(this.master); air.start()
  }

  setMuted(muted: boolean) { if (this.master) this.master.gain.setTargetAtTime(muted ? 0 : .035, this.context!.currentTime, .08) }
  stop() { this.context?.close(); this.context = undefined; this.master = undefined }
}
