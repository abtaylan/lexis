// mobile/targets/watch/LexisWatchApp.swift
import SwiftUI

@main
struct LexisWatchApp: App {
  @StateObject private var store = WatchStore()

  var body: some Scene {
    WindowGroup {
      ContentView()
        .environmentObject(store)
    }
  }
}
