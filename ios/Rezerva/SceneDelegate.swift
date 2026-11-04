import UIKit

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    private var web: WebViewController? { window?.rootViewController as? WebViewController }

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: windowScene)
        let vc = WebViewController()
        w.rootViewController = vc
        w.makeKeyAndVisible()
        window = w
        if let url = connectionOptions.urlContexts.first?.url {
            vc.handleIncoming(url: url)
        }
        if let item = connectionOptions.shortcutItem { EmergencyLaunch.handle(item) }
    }

    // Home Screen quick action (long-press the app icon) while the app is running.
    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem,
                     completionHandler: @escaping (Bool) -> Void) {
        completionHandler(EmergencyLaunch.handle(shortcutItem))
    }

    // A sync or backup file opened with Rezerva (Files, AirDrop, Mail...).
    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        if let url = URLContexts.first?.url { web?.handleIncoming(url: url) }
    }

    func sceneWillResignActive(_ scene: UIScene) { web?.flush() }
    func sceneDidBecomeActive(_ scene: UIScene) { web?.resumed() }
}
