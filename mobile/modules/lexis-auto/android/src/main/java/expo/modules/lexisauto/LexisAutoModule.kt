package expo.modules.lexisauto

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** JS -> yerel: Android Auto kataloğunu (şarkı listesi + metinler) yazar. */
class LexisAutoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LexisAuto")

    AsyncFunction("setCatalog") { json: String ->
      val ctx = appContext.reactContext ?: return@AsyncFunction false
      AutoCatalog.save(ctx, json)
      true
    }
  }
}
