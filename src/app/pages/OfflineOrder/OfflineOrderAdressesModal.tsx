import { OfflineOrderModalProps } from '../../helpers/Props'
import { Modal } from 'react-bootstrap'
import OrderAdresseItem from '../../components/OrderAdresseItem/OrderAdresseItem'

const OrderAdressesModal: React.FC<OfflineOrderModalProps> = ({ order, show, onHide }) => {

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className='fs-3'>Details De Livraison</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <OrderAdresseItem label='Nom et Prenom' value={order?.fullName} style='pb-3' />
        <OrderAdresseItem label='Telephone' value={`${order?.telephone}`} style='pb-3' />
        <OrderAdresseItem label='Adresse Email' value={`${order?.email}`} style='pb-3' />
        <OrderAdresseItem label='Adresse' value={`${order?.adresse}`} style='pb-3' />
        <OrderAdresseItem label='Ville' value={`${order?.ville}`} style='pb-3' />
        <OrderAdresseItem label='Code Postal' value={`${order?.codepostal}`} style='pb-3' />
      </Modal.Body>
    </Modal>
  )
}

export default OrderAdressesModal