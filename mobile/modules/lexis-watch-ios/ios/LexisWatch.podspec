Pod::Spec.new do |s|
  s.name           = 'LexisWatch'
  s.version        = '1.0.0'
  s.summary        = 'Lexis iPhone <-> Apple Watch WatchConnectivity bridge'
  s.description    = 'Sends the word-of-the-day digest to the watch and receives mini quiz results.'
  s.author         = 'Lexis'
  s.homepage       = 'https://lexiswords.com'
  s.platforms      = { :ios => '15.1' }
  s.source         = { :git => '' }
  s.static_framework = true
  s.frameworks     = 'WatchConnectivity'

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
