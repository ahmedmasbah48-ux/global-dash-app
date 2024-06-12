import { Modal } from 'react-bootstrap'
import { EmailDetailsModalProps } from '../../helpers/Props'

const EmailDetailsModal: React.FC<EmailDetailsModalProps> = ({ email, show, onHide }) => {

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className='fs-3'>Détails d'email</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <h3 className='text-info mb-5'>Message :</h3>
        <p className='ms-5'>
          <span className='fs-5 fw-bold'>
            {`${email?.message}`}
          </span>
        </p>

      </Modal.Body>
    </Modal>
  )
}

export default EmailDetailsModal